'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createHandoff } from '@/lib/lead-client';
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
        <div className="text-lg text-forest-700">Loading...</div>
      </div>
    </div>
  );
}

function HandoffContent({ offerId }: { offerId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  // Optional consent is never pre-ticked (MASTER_PROMPT Part 2 rule 6).
  const [shareData, setShareData] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleProceed = async () => {
    setLoading(true);
    setError(null);
    try {
      const { redirectUrl } = await createHandoff(offerId, shareData);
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
            Choose what we can share with the partner.
          </p>
        </div>

        {/* Consent options */}
        <div className="mb-6 space-y-4">
          {/* Share data */}
          <Card className="bg-white p-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={shareData}
                onChange={(e) => setShareData(e.target.checked)}
                className="mt-1 h-4 w-4 cursor-pointer accent-lime-600"
              />
              <div className="flex-1">
                <div className="font-semibold text-forest-900">
                  Share my profile
                </div>
                <div className="mt-1 text-sm text-forest-600">
                  Name, mobile, income band
                </div>
                <div className="mt-2 text-xs text-forest-600">
                  {shareData ? "Ticked: these details go to the partner." : "Unticked: nothing is shared. You can continue."}
                </div>
              </div>
            </label>
          </Card>

          {/* Never shared */}
          <Card className="border-green-200 bg-green-50 p-4">
            <div className="flex items-start gap-2">
              <span className="text-green-600">🔒</span>
              <div className="flex-1">
                <div className="font-semibold text-green-900">
                  Never shared
                </div>
                <div className="mt-1 text-sm text-green-700">
                  Your quiz answers, learning history, heart/kiwi counts, and app
                  behaviour. Only your profile data, if you consent.
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Disclosure */}
        <Card className="mb-6 bg-forest-50 p-4">
          <p className="text-xs text-forest-700">
            You&apos;re about to leave Finanz and open an account with our partner.
            When you&apos;re done, we&apos;ll show you a signed record of what happened.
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
            {loading ? 'Opening partner...' : 'Next: Partner account'}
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
