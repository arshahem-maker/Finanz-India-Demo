'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createHandoff } from '@/lib/lead-client';
import { getOffer, getPartner } from '@/content/offers';
import { Suspense } from 'react';
import { Callout, DisclosureLine, Emoji, FzButton } from '@/components/fz';

/**
 * /handoff/[offerId] — Consent & data handoff before partner journey
 *
 * This screen shows:
 * 1. Granular consent options (data sharing, nudges)
 * 2. Clear "never shared" commitments
 * 3. CTA to begin partner KYC
 * 4. Posts consent decision to /api/consents before redirecting
 */

export default function HandoffPage({
  params,
}: {
  params: Promise<{ offerId: string }>;
}) {
  const { offerId } = use(params);
  return (
    <Suspense fallback={<HandoffLoadingStub />}>
      <HandoffContent offerId={offerId} />
    </Suspense>
  );
}

function HandoffLoadingStub() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-forest-50">
      <div className="text-center">
        <div className="text-lg text-forest-700">Loading…</div>
      </div>
    </div>
  );
}

function HandoffContent({ offerId }: { offerId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const offer = getOffer(offerId);
  const partner = offer ? getPartner(offer.partnerId) : undefined;
  const [error, setError] = useState<string | null>(null);

  const handleProceed = async () => {
    setLoading(true);
    setError(null);
    try {
      const key = `finanz-demo-request:${offerId}`;
      const requestId = sessionStorage.getItem(key) ?? crypto.randomUUID();
      sessionStorage.setItem(key, requestId);
      const { redirectUrl } = await createHandoff(offerId, false, requestId);
      sessionStorage.removeItem(key);
      router.push(redirectUrl);
    } catch (err) {
      // Visible error, never silent. The user stays here and can try again.
      console.error('Handoff error:', err);
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  const handleDecline = () => {
    router.push('/home');
  };

  // Consent screen in the Finanz style (MASTER_PROMPT_V2 §9.14). The simulator shares nothing, so there are no
  // toggles: the server refuses profile sharing (see ADR-050).
  return (
    <main className="flex min-h-dvh flex-col bg-surface px-5 pb-8 pt-6 text-ink">
      <div className="flex flex-1 flex-col gap-5">
        <div className="flex flex-col items-center gap-3 text-center">
          <Emoji name="eye" size={80} />
          <h1 className="text-[28px] font-bold leading-[34px] tracking-[-0.01em] text-ink">What Finanz will share</h1>
          <p className="text-[15px] text-ink-3">Last step. Review what happens before you continue.</p>
        </div>

        <Callout>
          {partner?.name ?? "This partner"} (demo partner) is fictional. Nothing is shared with the partner in this demo: no
          name, no mobile number, no learning summary, and no income.
        </Callout>

        <p className="text-[15px] leading-6 text-ink-2">
          Continuing creates a demo reference for the simulated journey. No real account is opened and no payment is made. In a
          real arrangement Finanz could receive a fee.
        </p>

        {error ? <p role="alert" className="rounded-card bg-[#fdecec] p-3 text-[14px] text-bad">{error}</p> : null}
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <FzButton className="w-full" onClick={handleProceed} disabled={loading}>
          {loading ? "Opening partner…" : "Continue to simulation"}
        </FzButton>
        <FzButton variant="secondary" className="w-full" onClick={handleDecline}>
          Cancel
        </FzButton>
        <DisclosureLine />
      </div>
    </main>
  );
}
