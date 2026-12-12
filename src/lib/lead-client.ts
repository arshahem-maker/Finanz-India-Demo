/**
 * Browser-side lead operations. Each one runs on the server in cloud mode and on this device in
 * local demo mode (CLAUDE.md: local demo mode is an approved, visible fallback, never silent).
 */
import { getOffer, offerUnlocked } from '@/content/offers';
import { PATH_LESSONS } from '@/content/lessons';
import { readinessScore } from '@/lib/readiness';
import type { LeadStatus } from '@/lib/lead-machine';
import { generateRefCode } from '@/lib/ref-code';
import { useAppStore } from '@/lib/store/app-store';
import { ensureAnonymousSession } from '@/lib/supabase/anonymous';

export type PartnerEvent = 'kyc_started' | 'account_opened' | 'activated';

export interface LeadTimelineEvent {
  to: LeadStatus;
  at: string;
}

/** The qualification snapshot sent with a lead (MASTER_PROMPT §11.1), computed from real progress. */
export function qualificationFrom(progress: Record<string, { completed: boolean; bestScore: number }>) {
  const sipIds = PATH_LESSONS['sip-path'] ?? [];
  const completedIds = new Set(Object.keys(progress).filter((id) => progress[id]?.completed));
  const sipDone = sipIds.filter((id) => completedIds.has(id));
  const scores = sipDone.map((id) => progress[id].bestScore);
  const quizAccuracy = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length / 100 : 0;
  const readiness = readinessScore({
    sipLessonsDone: sipDone.length,
    sipLessonsTotal: sipIds.length,
    checklistConfirmed: 0,
    // The checklist is not tracked yet, so it is excluded from the score rather than assumed done.
    checklistTotal: 0,
    quizAccuracy,
  });
  return {
    lessons_done: completedIds.size,
    path_score: sipIds.length ? Math.round((sipDone.length / sipIds.length) * 100) : 0,
    readiness,
    intent: 'first_sip',
    completedIds,
  };
}

export interface LeadView {
  ref: string;
  status: LeadStatus;
  partnerId: string;
  offerId: string;
  events: LeadTimelineEvent[];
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
): Promise<{ ref: string; redirectUrl: string }> {
  const offer = getOffer(offerId);
  if (!offer) throw new Error('This offer is no longer available.');

  const fields = shareProfile ? ['name', 'mobile'] : [];
  const progress = useAppStore.getState().progress;
  const { completedIds, ...qualification } = qualificationFrom(progress);
  if (!offerUnlocked(offer, completedIds)) {
    throw new Error('Finish the lessons on this path to unlock this offer.');
  }

  if (isLocalMode()) {
    const ref = generateRefCode();
    const now = new Date().toISOString();
    useAppStore.getState().addLocalLead({
      ref,
      offerId,
      partnerId: offer.partnerId,
      status: 'handed_off',
      consent: { granted: shareProfile, fields, noticeVersion: CONSENT_NOTICE },
      events: [
        { from: null, to: 'created', at: now, source: 'app' },
        { from: 'created', to: 'handed_off', at: now, source: 'app' },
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
      qualification,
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
export async function reportPartnerEvent(ref: string, event: PartnerEvent): Promise<void> {
  if (isLocalMode()) {
    const status = useAppStore.getState().advanceLocalLead(ref, event, new Date().toISOString());
    if (status === null) throw new Error('This request is not on this device any more.');
    return;
  }
  await ensureAnonymousSession();
  const res = await fetch('/api/simulator/partner-event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ref, event }),
  });
  if (!res.ok) throw new Error(`Partner update failed (${await readError(res)}).`);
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
