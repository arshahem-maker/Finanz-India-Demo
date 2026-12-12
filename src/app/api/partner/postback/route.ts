import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import 'server-only';
import { verifyPostback, isPostbackFresh } from '@/lib/hmac';
import { canTransition, type LeadStatus } from '@/lib/lead-machine';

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
  event: z.enum(['kyc_started', 'account_opened', 'activated', 'rejected']),
  meta: z.record(z.string(), z.unknown()).default({}),
  timestamp: z.number(),
  signature: z.string().regex(/^[a-f0-9]{64}$/),
});

const EVENT_TO_STATUS: Record<z.infer<typeof postbackSchema>['event'], LeadStatus> = {
  kyc_started: 'kyc_started',
  account_opened: 'account_opened',
  activated: 'activated',
  rejected: 'rejected',
};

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

  const { data: lead, error: leadError } = await admin
    .from('leads')
    .select('id, status, partner_id')
    .eq('ref_code', parsed.refCode)
    .maybeSingle();

  if (leadError) {
    console.error('Postback lead lookup failed:', leadError.message);
    return json(500, 'lookup_failed', { message: 'Could not read the lead' });
  }
  if (!lead || lead.partner_id !== parsed.partnerId) {
    return json(404, 'not_found', { message: 'No matching lead for this partner' });
  }

  const from = lead.status as LeadStatus;
  const to = EVENT_TO_STATUS[parsed.event];
  if (from === to || !canTransition(from, to)) {
    // Repeats and backward moves are no-ops (spec 11.1): report the current state.
    return json(200, null, { ok: true, status: from, changed: false });
  }

  const { error: updateError } = await admin
    .from('leads')
    .update({ status: to })
    .eq('id', lead.id);
  if (updateError) {
    console.error('Postback lead update failed:', updateError.message);
    return json(500, 'update_failed', { message: 'Could not update the lead' });
  }

  const { error: eventError } = await admin.from('lead_events').insert({
    lead_id: lead.id,
    from_status: from,
    to_status: to,
    source: 'partner_postback',
    meta: parsed.meta,
  });
  if (eventError) {
    console.error('Postback event insert failed:', eventError.message);
  }

  return json(200, null, { ok: true, status: to, changed: true });
}
