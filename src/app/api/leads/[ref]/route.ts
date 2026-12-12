import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import 'server-only';
import { REF_CODE_PATTERN } from '@/lib/ref-code';

/**
 * GET /api/leads/[ref] — the signed-in owner's lead and its timeline.
 * Returns 404 for another user's ref too, so refs cannot be used to probe for other leads.
 */
export async function GET(_request: NextRequest, { params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  if (!REF_CODE_PATTERN.test(ref)) {
    return NextResponse.json({ error: { code: 'not_found', message: 'No such request' } }, { status: 404 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!supabaseUrl || !publishableKey || !secretKey) {
    return NextResponse.json({ error: { code: 'not_configured', message: 'Cloud mode is not configured' } }, { status: 503 });
  }

  const cookieStore = await cookies();
  const session = createServerClient(supabaseUrl, publishableKey, {
    cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} },
  });
  const {
    data: { user },
  } = await session.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: { code: 'unauthorised', message: 'Sign in first' } }, { status: 401 });
  }

  const admin = createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: lead, error } = await admin
    .from('leads')
    .select('id, ref_code, status, partner_id, offer_id')
    .eq('ref_code', ref)
    .eq('user_id', user.id)
    .maybeSingle();
  if (error) {
    console.error('Lead read failed:', error.message);
    return NextResponse.json({ error: { code: 'lookup_failed', message: 'Could not read the request' } }, { status: 500 });
  }
  if (!lead) {
    return NextResponse.json({ error: { code: 'not_found', message: 'No such request' } }, { status: 404 });
  }

  const { data: events, error: eventsError } = await admin
    .from('lead_events')
    .select('from_status, to_status, created_at')
    .eq('lead_id', lead.id)
    .order('created_at', { ascending: true })
    .order('id', { ascending: true });
  if (eventsError) {
    console.error('Lead events read failed:', eventsError.message);
    return NextResponse.json({ error: { code: 'lookup_failed', message: 'Could not read the timeline' } }, { status: 500 });
  }

  return NextResponse.json({
    lead: {
      ref_code: lead.ref_code,
      status: lead.status,
      partner_id: lead.partner_id,
      offer_id: lead.offer_id,
    },
    events: (events ?? []).map((e) => ({
      from_status: e.from_status,
      to_status: e.to_status,
      created_at: e.created_at,
    })),
  });
}
