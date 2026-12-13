import type { SharingRecord } from '@/lib/receipt';
/**
 * Browser-side lead operations. Each one runs on the server in cloud mode and on this device in
 * local demo mode (CLAUDE.md: local demo mode is an approved, visible fallback, never silent).
 */
import { getOffer, offerEligible } from '@/content/offers';
import type { LeadStatus } from '@/lib/lead-machine';
import { generateRefCode } from '@/lib/ref-code';
import { useAppStore } from '@/lib/store/app-store';
import { ensureAnonymousSession } from '@/lib/supabase/anonymous';

export type PartnerEvent = 'handed_off' | 'kyc_started' | 'account_opened' | 'activated';

export interface LeadTimelineEvent {
  to: LeadStatus;
  at: string;
}

export interface LeadView {
  ref: string;
  status: LeadStatus;
  partnerId: string;
  offerId: string;
  events: LeadTimelineEvent[];
  /** Present for device leads. Cloud responses do not return the consent record, so cloud receipts show none. */
  sharing?: SharingRecord;
}

const CONSENT_NOTICE = 'in-2026-12-v1';

export function isLocalMode(): boolean {
  return (
    process.env.NEXT_PUBLIC_FORCE_LOCAL_MODE === 'true' || useAppStore.getState().mode === 'local'
  );
}

async function readError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { error?: { message?: string } | string };
    if (typeof body.error === 'string') return body.error;
    if (body.error?.message) return body.error.message;
  } catch {
    // Non-JSON error body: fall through to the status code.
  }
  return `HTTP ${res.status}`;
}

/** Consent, then lead creation. Returns the ref code and the partner page to open. */
export async function createHandoff(
  offerId: string,
  shareProfile: boolean,
  requestId: string,
): Promise<{ ref: string; redirectUrl: string }> {
  const offer = getOffer(offerId);
  if (!offer) throw new Error('This offer is no longer available.');

  // The simulator does not send profile data. Do not record permission for data it cannot share.
  if (shareProfile) throw new Error('Profile sharing is unavailable in this demonstration.');
  const fields: string[] = [];
  const progress = useAppStore.getState().progress;
  const completedIds = new Set(Object.keys(progress).filter((id) => progress[id]?.completed));
  if (!offerEligible(offer, completedIds, useAppStore.getState().isAdult, useAppStore.getState().answers.stage)) {
    throw new Error('This example requires an adult worker profile and a completed learning path.');
  }

  if (isLocalMode()) {
    const existing = Object.values(useAppStore.getState().leads).find((lead) => lead.requestId === requestId);
    if (existing) {
      if (existing.offerId !== offerId) throw new Error('This request belongs to another offer.');
      return { ref: existing.ref, redirectUrl: `/partner/${existing.partnerId}/${existing.ref}` };
    }
    const ref = generateRefCode();
    const now = new Date().toISOString();
    useAppStore.getState().addLocalLead({
      ref,
      requestId,
      offerId,
      partnerId: offer.partnerId,
      status: 'created',
      consent: { granted: shareProfile, fields, noticeVersion: CONSENT_NOTICE },
      events: [
        { from: null, to: 'created', at: now, source: 'app' },
      ],
      createdAt: now,
    });
    return { ref, redirectUrl: `/partner/${offer.partnerId}/${ref}` };
  }

  // The boot sign-in may still be in flight. Cloud calls need the session cookie, so wait for it.
  await ensureAnonymousSession();
  const consentRes = await fetch('/api/consents', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      purpose: 'partner_share',
      partnerId: offer.partnerId,
      granted: shareProfile,
      fields,
      noticeVersion: CONSENT_NOTICE,
    }),
  });
  if (!consentRes.ok) throw new Error(`Could not record your consent (${await readError(consentRes)}).`);
  const { consentId } = (await consentRes.json()) as { consentId: string };

  const leadRes = await fetch('/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      offerId,
      consentId,
      requestId,
    }),
  });
  if (leadRes.status === 403) {
    // The server re-checks lesson progress. A 403 here usually means this device's progress never reached
    // the server (for example, sign-in was rate-limited), so say that, not "finish the lessons".
    throw new Error("We could not confirm your lesson progress with the server. Check your connection and try again.");
  }
  if (!leadRes.ok) throw new Error(`Could not open your ${offer.product.toLowerCase()} request (${await readError(leadRes)}).`);
  const lead = (await leadRes.json()) as { refCode: string; redirectUrl: string };
  return { ref: lead.refCode, redirectUrl: lead.redirectUrl };
}

/** The simulated partner reports a step. In cloud mode the server signs it. */
const EVENT_ORDER: Record<string, number> = { created: 0, handed_off: 1, kyc_started: 2, account_opened: 3, activated: 4 };
export async function reportPartnerEvent(ref: string, event: PartnerEvent): Promise<void> {
  let status: string;
  if (isLocalMode()) {
    const result = useAppStore.getState().advanceLocalLead(ref, event, new Date().toISOString());
    if (result === null) throw new Error('This request is not on this device any more.');
    status = result;
  } else {
    await ensureAnonymousSession();
    const res = await fetch('/api/simulator/partner-event', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ref, event }),
    });
    if (!res.ok) throw new Error(`Partner update failed (${await readError(res)}).`);
    status = ((await res.json()) as { status: string }).status;
  }
  if ((EVENT_ORDER[status] ?? -1) < EVENT_ORDER[event]) throw new Error('The previous simulation step has not been confirmed.');
}

/** Null when the ref is unknown here, so the caller can say so. Errors are thrown, never swallowed. */
export async function loadLead(ref: string): Promise<LeadView | null> {
  if (isLocalMode()) {
    const lead = useAppStore.getState().leads[ref];
    if (!lead) return null;
    return {
      ref,
      status: lead.status,
      partnerId: lead.partnerId,
      offerId: lead.offerId,
      events: lead.events.map((e) => ({ to: e.to, at: e.at })),
      sharing: { granted: lead.consent.granted, permittedFields: lead.consent.fields, transmittedFields: [] },
    };
  }
  await ensureAnonymousSession();
  const res = await fetch(`/api/leads/${encodeURIComponent(ref)}`, { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Could not load your request (${await readError(res)}).`);
  const body = (await res.json()) as {
    lead: { ref_code: string; status: LeadStatus; partner_id: string; offer_id: string };
    events: { to_status: LeadStatus; created_at: string }[];
  };
  return {
    ref: body.lead.ref_code,
    status: body.lead.status,
    partnerId: body.lead.partner_id,
    offerId: body.lead.offer_id,
    events: body.events.map((e) => ({ to: e.to_status, at: e.created_at })),
  };
}
