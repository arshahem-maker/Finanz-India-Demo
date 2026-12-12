'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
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
  params: { offerId },
}: {
  params: { offerId: string };
}) {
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
  const [shareData, setShareData] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleProceed = async () => {
    setLoading(true);
    setError(null);

    try {
      // Step 1: Record consent
      const consentRes = await fetch('/api/consents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          purpose: 'partner_share',
          partnerId: 'demo',
          granted: shareData,
          fields: shareData ? ['name', 'mobile'] : [],
          noticeVersion: 'in-2026-12-v1',
        }),
      });

      if (!consentRes.ok) {
        throw new Error('Failed to record consent');
      }

      const consentData = await consentRes.json();

      // Step 2: Create lead
      const leadRes = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          offerId,
          consentId: consentData.consentId,
          qualification: {
            lessons_done: 1, // For demo, assume 1 lesson done
            path_score: 75,
            readiness: 80,
            intent: 'first_sip',
          },
        }),
      });

      if (!leadRes.ok) {
        throw new Error('Failed to create lead');
      }

      const leadData = await leadRes.json();

      // Step 3: Redirect to partner KYC
      router.push(leadData.redirectUrl);
    } catch (err) {
      console.error('Handoff error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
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
            <div className="flex items-start gap-3">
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
              </div>
            </div>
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
            className="w-full bg-lime-600 text-white hover:bg-lime-700"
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
