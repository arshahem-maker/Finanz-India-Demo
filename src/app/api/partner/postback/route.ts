import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import 'server-only';
import { verifyPostback, isPostbackFresh } from '@/lib/hmac';

/**
 * POST /api/partner/postback — signed webhook from a partner.
 *
 * Body (JSON):
 *   { refCode, partnerId, event, meta, timestamp, signature }
 *
 * `signature` = HMAC-SHA256 (hex) over the canonical payload
 *   { refCode, partnerId, event, meta, timestamp }
 * using PARTNER_WEBHOOK_SECRET. Only the server signs (the simulator route),
 * so the secret never reaches the browser.
 */

const postbackSchema = z.object({
  refCode: z.string().regex(/^FZ-[A-Z0-9]{8}$/),
  partnerId: z.string().min(1).max(64),
  event: z.enum(['handed_off', 'kyc_started', 'account_opened', 'activated', 'rejected']),
  meta: z.record(z.string(), z.unknown()).default({}),
  timestamp: z.number(),
  signature: z.string().regex(/^[a-f0-9]{64}$/),
});

const json = (status: number, code: string | null, body: Record<string, unknown> = {}) =>
  NextResponse.json(code ? { error: { code, message: String(body.message ?? code) } } : body, {
    status,
  });

export async function POST(request: NextRequest) {
  const secret = process.env.PARTNER_WEBHOOK_SECRET;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!secret || !supabaseUrl || !secretKey) {
    console.error('Postback: server configuration missing');
    return json(503, 'not_configured', { message: 'Partner postbacks are not configured' });
  }

  let parsed: z.infer<typeof postbackSchema>;
  try {
    parsed = postbackSchema.parse(await request.json());
  } catch {
    return json(400, 'invalid_request', { message: 'Invalid postback body' });
  }

  if (!isPostbackFresh(parsed.timestamp)) {
    return json(400, 'stale', { message: 'Postback timestamp is outside the 5 minute window' });
  }

  const { signature, ...signedPayload } = parsed;
  if (!verifyPostback(signedPayload, secret, signature)) {
    return json(403, 'bad_signature', { message: 'Signature check failed' });
  }

  // Service-role client: this is a server-to-server write. Never exposed to the browser.
  const admin = createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await admin.rpc('transition_demo_referral', {
    p_ref: parsed.refCode, p_partner: parsed.partnerId, p_to: parsed.event,
  });
  if (error || !data) {
    if (/not_found/.test(error?.message ?? '')) return json(404, 'not_found', { message: 'No matching request' });
    console.error('Postback transition failed:', error?.message);
    return json(503, 'transition_failed', { message: 'Could not update the simulation' });
  }
  return NextResponse.json(data);
}
