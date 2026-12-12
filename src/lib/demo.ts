/**
 * Demo utilities for seeding test data and journey simulation
 *
 * Used by e2e tests and presenter mode to generate realistic lead flows
 */

export interface DemoLeadConfig {
  lessonsCompleted?: number;
  pathScore?: number;
  readiness?: number;
  intent?: number;
  partnerId?: string;
}

/**
 * Generate a unique ref code (FZ-XXXXXXXX format)
 */
export function generateRefCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `FZ-${code}`;
}

/**
 * Seed a full journey to a specific stage
 *
 * @param stage - Which stage to seed to: 'consent', 'handoff', 'kyc', 'activated', or 'done'
 * @param config - Optional lead configuration
 * @returns Object with URLs and lead data for navigation
 */
export async function seedTo(
  stage: 'consent' | 'handoff' | 'kyc' | 'activated' | 'done',
  config: DemoLeadConfig = {}
): Promise<{
  status: 'ok';
  stage: string;
  leadId: string;
  refCode: string;
  offerId: string;
  consentId: string;
  partnerId: string;
  urls: Record<string, string>;
}> {
  const defaults: DemoLeadConfig = {
    lessonsCompleted: 1,
    pathScore: 75,
    readiness: 80,
    intent: 85,
    partnerId: 'peepal-invest',
    ...config,
  };

  const refCode = generateRefCode();
  const offerId = 'peepal-first-sip';
  const partnerId = defaults.partnerId || 'peepal-invest';

  // Step 1: Consent
  if (stage === 'consent') {
    return {
      status: 'ok',
      stage: 'consent',
      leadId: refCode,
      refCode,
      offerId,
      consentId: '',
      partnerId,
      urls: {
        offer: `/offer/${offerId}`,
        consent: `/handoff/${offerId}`,
      },
    };
  }

  // Step 2-3: Consent → Handoff
  let consentId = '';
  if (stage === 'handoff' || stage === 'kyc' || stage === 'activated' || stage === 'done') {
    // Record consent
    const consentRes = await fetch('/api/consents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        purpose: 'partner_share',
        granted: true,
        fields: ['name', 'mobile', 'income_band'],
        partnerId,
      }),
    });

    const consentData = await consentRes.json();
    consentId = consentData.consentId;
  }

  if (stage === 'handoff') {
    return {
      status: 'ok',
      stage: 'handoff',
      leadId: refCode,
      refCode,
      offerId,
      consentId,
      partnerId,
      urls: {
        offer: `/offer/${offerId}`,
        handoff: `/handoff/${offerId}`,
        partner: `/partner/${partnerId}/${refCode}`,
      },
    };
  }

  // Step 4-5: Create lead
  let leadId = refCode;
  if (stage === 'kyc' || stage === 'activated' || stage === 'done') {
    const leadRes = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        offerId,
        consentId,
        qualification: {
          lessons_done: defaults.lessonsCompleted || 1,
          path_score: defaults.pathScore || 75,
          readiness: defaults.readiness || 80,
          intent: defaults.intent || 85,
        },
      }),
    });

    const leadData = await leadRes.json();
    leadId = leadData.leadId;
  }

  if (stage === 'kyc') {
    return {
      status: 'ok',
      stage: 'kyc',
      leadId,
      refCode,
      offerId,
      consentId,
      partnerId,
      urls: {
        partner: `/partner/${partnerId}/${refCode}`,
        done: `/done/${refCode}`,
      },
    };
  }

  // Step 6-7: Partner postback → Done
  if (stage === 'activated' || stage === 'done') {
    // Simulate partner event (normally via webhook)
    // The simulator signs server-side, so the browser never sees the webhook secret.
    await fetch('/api/simulator/partner-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ref: refCode, event: 'activated' }),
    });
  }

  return {
    status: 'ok',
    stage,
    leadId,
    refCode,
    offerId,
    consentId,
    partnerId,
    urls: {
      done: `/done/${refCode}`,
    },
  };
}

/**
 * Quick reference for demo partners
 */
export const DEMO_PARTNERS = [
  {
    id: 'peepal-invest',
    name: 'Peepal Invest',
    color: '#4F7C00',
    productName: 'First Sip',
  },
  {
    id: 'nilgiri-markets',
    name: 'Nilgiri Markets',
    color: '#1D3557',
    productName: 'First Sip',
  },
  {
    id: 'tulsi-bank',
    name: 'Tulsi Bank',
    color: '#8B4513',
    productName: 'FirstCard',
  },
];

/**
 * Demo offer IDs available in the system
 */
export const DEMO_OFFERS = [
  'peepal-first-sip',
  'nilgiri-first-sip',
  'tulsi-firstcard',
];
