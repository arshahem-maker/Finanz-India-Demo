import { createClient } from '@supabase/supabase-js';
import { LIMITS } from '@/lib/rate-limits';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import 'server-only';

/**
 * POST /api/consents — Record a consent decision for DPDP compliance.
 *
 * The consent is append-only and immutable. The partner can only see shared fields
 * if the user grants consent. This endpoint is called before the handoff.
 *
 * Request body:
 * {
 *   purpose: "partner_share" | "nudges" | "product_analytics",
 *   partnerId?: string,
 *   granted: boolean,
 *   fields: string[] (e.g. ["name", "mobile"]),
 *   noticeVersion: string
 * }
 *
 * Response: { consentId: uuid, shared: string[] | null }
 */

const consentSchema = z.object({
  purpose: z.enum(['partner_share', 'nudges', 'product_analytics']),
  partnerId: z.string().optional(),
  granted: z.boolean(),
  fields: z.array(z.string()).default([]),
  noticeVersion: z.string(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const consent = consentSchema.parse(body);

    // Get user ID from session
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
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


    // Insert consent (append-only)
    // Rate limit: consent records are append-only, so cap how many one visitor can write.
    const { count: consentCount, error: capError } = await db
      .from('consents')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId);
    if (capError) {
      console.error('Consent cap read error:', capError);
      return NextResponse.json({ error: 'Could not check your limit' }, { status: 500 });
    }
    if ((consentCount ?? 0) >= LIMITS.consentsTotal) {
      return NextResponse.json(
        { error: { code: 'rate_limited', message: 'Too many consent records for this device.' } },
        { status: 429 },
      );
    }

    const { data, error } = await db
      .from('consents')
      .insert({
        user_id: userId,
        purpose: consent.purpose,
        partner_id: consent.partnerId || null,
        granted: consent.granted,
        fields: consent.granted ? consent.fields : [],
        notice_version: consent.noticeVersion,
      })
      .select('id, fields, granted')
      .single();

    if (error) {
      console.error('Consent insert error:', error);
      return NextResponse.json(
        { error: 'Failed to record consent' },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        consentId: data.id,
        shared: data.granted ? data.fields : null,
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
    console.error('Consents route error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
