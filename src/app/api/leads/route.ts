import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import 'server-only';
import { generateRefCode } from '@/lib/ref-code';
import { PATH_LESSONS } from '@/content/lessons';
import { getOffer } from '@/content/offers';

const leadSchema = z.object({ offerId: z.string().min(1).max(64), consentId: z.uuid(), requestId: z.uuid() });

/** Creates a fictional referral and its first event in one transaction. */
export async function POST(request: NextRequest) {
  const parsed = leadSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  const offer = getOffer(parsed.data.offerId);
  if (!offer || offer.category !== 'investing') return NextResponse.json({ error: 'Offer not found' }, { status: 404 });
  const cookieStore = await cookies();
  const session = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: { getAll: () => cookieStore.getAll(), setAll: (values) => values.forEach(({ name, value, options }) => cookieStore.set(name, value, options)) },
  });
  const { data: { user } } = await session.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  // Ref collisions are retried; the request ID keeps a lost-response retry idempotent.
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data, error } = await admin.rpc('create_demo_referral', {
      p_user: user.id, p_request: parsed.data.requestId, p_offer: offer.id,
      p_consent: parsed.data.consentId, p_ref: generateRefCode(), p_expected_path: offer.pathId, p_expected_partner: offer.partnerId, p_path_lessons: PATH_LESSONS[offer.pathId] ?? [],
    });
    if (!error && data) return NextResponse.json(data, { status: 201 });
    if (error?.code === '23505') continue;
    if (/not_eligible|invalid_permission|stale_permission/.test(error?.message ?? '')) return NextResponse.json({ error: { code: 'not_eligible', message: 'We could not confirm your progress or permission. Please try again.' } }, { status: 403 });
    if (/rate_limited/.test(error?.message ?? '')) return NextResponse.json({ error: { code: 'rate_limited', message: 'Too many requests today. Try again tomorrow.' } }, { status: 429 });
    console.error('Demo referral creation failed:', error?.message);
    return NextResponse.json({ error: 'Could not create the demo request' }, { status: 503 });
  }
  return NextResponse.json({ error: 'Could not create a reference. Try again.' }, { status: 503 });
}
