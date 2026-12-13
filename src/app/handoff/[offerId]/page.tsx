'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createHandoff } from '@/lib/lead-client';
import { getOffer, getPartner } from '@/content/offers';
import { Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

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

  return (
    <div className="flex min-h-screen flex-col items-center bg-forest-50 px-4 py-8">
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mb-2 text-sm text-forest-700">Last step</div>
          <h1 className="text-2xl font-bold text-forest-900">Your data</h1>
          <p className="mt-2 text-sm text-forest-600">
            Review what happens before continuing.
          </p>
        </div>

        <Card className="mb-6 bg-white p-4">
          <h2 className="font-semibold text-forest-900">Fictional partner simulation</h2>
          <p className="mt-2 text-sm text-forest-700">
            {partner?.name ?? 'This partner'} is fictional. Continuing creates a demo reference for the simulated journey.
            No profile details, quiz answers or contact information are sent to a partner.
          </p>
          <p className="mt-2 text-sm text-forest-700">In a real arrangement Finanz could receive a fee. There is no real transaction or payment here.</p>
        </Card>

        {/* Error message */}
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Disclosure */}
        <Card className="mb-6 bg-forest-50 p-4">
          <p className="text-xs text-forest-700">
            You&apos;ll stay in this demo. No real account will be opened.
          </p>
        </Card>

        {/* CTAs */}
        <div className="space-y-3">
          <Button
            onClick={handleProceed}
            disabled={loading}
            className="w-full bg-lime-500 text-forest-900 hover:bg-lime-400"
            size="lg"
          >
            {loading ? 'Opening partner...' : 'Continue to simulation'}
          </Button>

          <Button
            onClick={handleDecline}
            variant="outline"
            className="w-full border-forest-300 text-forest-700 hover:bg-forest-100"
            size="lg"
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
