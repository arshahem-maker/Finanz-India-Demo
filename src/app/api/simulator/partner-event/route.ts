import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import 'server-only';
import { signPostback } from '@/lib/hmac';
import { POST as postPostback } from '@/app/api/partner/postback/route';

/**
 * POST /api/simulator/partner-event — the simulated partner.
 *
 * The browser cannot hold the webhook secret, so the simulator runs on the server:
 * it checks the caller owns the lead, signs the canonical payload and forwards it to
 * the real postback handler. That keeps the simulated journey on the same signed path a
 * real partner would use.
 *
 * Body: { ref: "FZ-XXXXXXXX", event: "kyc_started" | "account_opened" | "activated" }
 * Response: { status }
 */

const bodySchema = z.object({
  ref: z.string().regex(/^FZ-[A-Z0-9]{8}$/),
  event: z.enum(['handed_off', 'kyc_started', 'account_opened', 'activated']),
});

const json = (status: number, code: string | null, message?: string) =>
  NextResponse.json(
    code ? { error: { code, message: message ?? code } } : { status: message },
    { status },
  );

export async function POST(request: NextRequest) {
  const secret = process.env.PARTNER_WEBHOOK_SECRET;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!secret || !supabaseUrl || !publishableKey || !secretKey) {
    return json(503, 'not_configured', 'Partner simulator is not configured');
  }

  let body: z.infer<typeof bodySchema>;
  try {
    body = bodySchema.parse(await request.json());
  } catch {
    return json(400, 'invalid_request', 'Invalid simulator request');
  }

  const cookieStore = await cookies();
  const session = createServerClient(supabaseUrl, publishableKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: () => {},
    },
  });
  const {
    data: { user },
  } = await session.auth.getUser();
  if (!user) {
    return json(401, 'unauthorised', 'Sign in first');
  }

  const admin = createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: lead, error } = await admin
    .from('leads')
    .select('ref_code, partner_id')
    .eq('ref_code', body.ref)
    .eq('user_id', user.id)
    .maybeSingle();
  if (error) {
    return json(500, 'lookup_failed', 'Could not read the lead');
  }
  if (!lead) {
    // Same answer for "not yours" and "does not exist": no ref enumeration.
    return json(404, 'not_found', 'No such lead');
  }

  const timestamp = Date.now();
  // Key order must match the postback schema, because the signature covers the JSON text.
  const signedPayload = {
    refCode: lead.ref_code,
    partnerId: lead.partner_id,
    event: body.event,
    meta: {},
    timestamp,
  };
  const signature = signPostback(signedPayload, secret);

  const forwarded = new NextRequest(new URL('/api/partner/postback', request.url), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ...signedPayload, signature }),
  });
  const res = await postPostback(forwarded);
  const result = (await res.json()) as { status?: string; error?: { message?: string } };
  if (!res.ok || !result.status) {
    return json(res.status, 'postback_failed', result.error?.message ?? 'Partner postback failed');
  }

  return NextResponse.json({ status: result.status });
}
