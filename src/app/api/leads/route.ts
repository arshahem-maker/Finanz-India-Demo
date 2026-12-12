import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import 'server-only';
import { generateRefCode } from '@/lib/ref-code';
import { pathComplete } from '@/content/lessons';
import { istDayStartIso, LIMITS } from '@/lib/rate-limits';

/**
 * POST /api/leads — Create a lead and begin handoff to partner.
 *
 * This endpoint:
 * 1. Creates a lead record with a unique ref_code (FZ-XXXXXXXX format)
 * 2. Records the qualification data (lessons_done, path_score, readiness)
 * 3. Returns the lead ID and ref code for handoff
 *
 * Request body:
 * {
 *   offerId: string,
 *   consentId: uuid,
 *   qualification: {
 *     lessons_done: number,
 *     path_score: number (0-100),
 *     readiness: number (0-100),
 *     intent: string
 *   }
 * }
 *
 * Response: { leadId: uuid, refCode: string, redirectUrl: string }
 */

const leadSchema = z.object({
  offerId: z.string(),
  consentId: z.string().uuid(),
  qualification: z.object({
    lessons_done: z.number().int().nonnegative(),
    path_score: z.number().min(0).max(100),
    readiness: z.number().min(0).max(100),
    intent: z.string(),
  }),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const leadReq = leadSchema.parse(body);

    // Get user ID from session
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SECRET_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          },
        },
      },
    );

    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }

    const userId = userData.user.id;
    // Writes use a plain admin client. A client that carries the user's session would run as
    // 'authenticated', and RLS (correctly) refuses direct writes to these tables.
    const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });


    // Get offer to fetch partner_id
    const { data: offerData, error: offerError } = await db
      .from('offers')
      .select('partner_id, path_id')
      .eq('id', leadReq.offerId)
      .single();

    if (offerError || !offerData) {
      return NextResponse.json({ error: 'Offer not found' }, { status: 404 });
    }

    // Eligibility is checked here, not trusted from the client: the path must be complete (spec 11.3).
    const { data: doneRows, error: doneError } = await db
      .from('lesson_progress')
      .select('lesson_id')
      .eq('user_id', userId)
      .eq('status', 'completed');
    if (doneError) {
      console.error('Eligibility read error:', doneError);
      return NextResponse.json({ error: 'Could not check eligibility' }, { status: 500 });
    }
    const completed = new Set((doneRows ?? []).map((r) => r.lesson_id));
    if (!pathComplete(offerData.path_id, completed)) {
      return NextResponse.json(
        { error: { code: 'not_eligible', message: 'Finish the lessons on this path first.' } },
        { status: 403 },
      );
    }

    // Rate limit: a visitor can open a limited number of leads per IST day.
    const { count: leadsToday, error: capError } = await db
      .from('leads')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('created_at', istDayStartIso());
    if (capError) {
      console.error('Lead cap read error:', capError);
      return NextResponse.json({ error: 'Could not check your limit' }, { status: 500 });
    }
    if ((leadsToday ?? 0) >= LIMITS.leadsPerDay) {
      return NextResponse.json(
        { error: { code: 'rate_limited', message: 'You have opened too many requests today. Try again tomorrow.' } },
        { status: 429 },
      );
    }

    // Generate unique ref code
    let refCode = '';
    let attempts = 0;
    const maxAttempts = 10;

    while (attempts < maxAttempts) {
      refCode = generateRefCode();
      const { data: existing } = await db
        .from('leads')
        .select('id')
        .eq('ref_code', refCode)
        .limit(1);

      if (!existing || existing.length === 0) break;
      attempts++;
    }

    if (attempts >= maxAttempts) {
      return NextResponse.json(
        { error: 'Failed to generate unique ref code' },
        { status: 500 },
      );
    }

    // Create lead
    const { data, error } = await db
      .from('leads')
      .insert({
        ref_code: refCode,
        user_id: userId,
        offer_id: leadReq.offerId,
        partner_id: offerData.partner_id,
        status: 'created',
        qualification: leadReq.qualification,
        consent_id: leadReq.consentId,
        shared_fields: [],
      })
      .select('id')
      .single();

    if (error) {
      console.error('Lead insert error:', error);
      return NextResponse.json(
        { error: 'Failed to create lead' },
        { status: 500 },
      );
    }

    // Every transition writes a lead_events row, creation included (the engine funnel relies on it).
    const { error: createdEventError } = await db.from('lead_events').insert({
      lead_id: data.id,
      from_status: null,
      to_status: 'created',
      source: 'app',
    });
    if (createdEventError) {
      console.error('Lead creation event error:', createdEventError);
    }

    // Advance status to handed_off
    const { error: updateError } = await db
      .from('leads')
      .update({ status: 'handed_off' })
      .eq('id', data.id);

    if (updateError) {
      console.error('Lead status update error:', updateError);
    }

    // Log the handoff event
    await db
      .from('lead_events')
      .insert({
        lead_id: data.id,
        from_status: 'created',
        to_status: 'handed_off',
        source: 'app',
      });

    return NextResponse.json(
      {
        leadId: data.id,
        refCode,
        redirectUrl: `/partner/${offerData.partner_id}/${refCode}`,
      },
      { status: 201 },
    );
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request', details: err.issues },
        { status: 400 },
      );
    }
    console.error('Leads route error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
