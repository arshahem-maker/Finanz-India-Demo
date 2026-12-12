'use client';

import { useState } from 'react';
import { notFound, useRouter } from 'next/navigation';
import { getOffer, getPartner, offerUnlocked } from '@/content/offers';
import { PATH_LESSONS } from '@/content/lessons';
import { useAppStore } from '@/lib/store/app-store';
import { useHydrated } from '@/lib/store/use-hydrated';
import { Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Link from 'next/link';

/**
 * /offer/[offerId] — Partner offer disclosure and CTA
 *
 * This screen shows:
 * 1. Partner name and product
 * 2. Key terms (fees, benefits)
 * 3. Equal-weight "Not now" and "Compare offer" CTAs
 * 4. Disclosure of data sharing and partnership
 */

export function OfferPage({ offerId }: { offerId: string }) {
  return (
    <Suspense fallback={<OfferLoadingStub />}>
      <OfferContent offerId={offerId} />
    </Suspense>
  );
}

function OfferLoadingStub() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-forest-50">
      <div className="text-center">
        <div className="text-lg text-forest-700">Loading offer...</div>
      </div>
    </div>
  );
}

function OfferContent({ offerId }: { offerId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // For Phase 5 demo: use static partner data
  const offer = getOffer(offerId);
  if (!offer) {
    notFound();
  }
  const partner = getPartner(offer.partnerId);
  const hydrated = useHydrated();
  const progress = useAppStore((s) => s.progress);
  const completedIds = new Set(Object.keys(progress).filter((id) => progress[id]?.completed));
  const unlocked = hydrated && offerUnlocked(offer, completedIds);
  const nextLesson = (PATH_LESSONS[offer.pathId] ?? []).find((id) => !completedIds.has(id));

  const handleProceed = () => {
    setLoading(true);
    // Navigate to handoff screen
    router.push(`/handoff/${offerId}`);
  };

  const handleDecline = () => {
    // Go back to home
    router.push('/home');
  };

  return (
    <div className="flex min-h-screen flex-col items-center bg-forest-50 px-4 py-8">
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mb-2 text-sm text-forest-700">Partner offer</div>
          <h1 className="text-2xl font-bold text-forest-900">{partner?.name ?? 'Demo partner'}</h1>
        </div>

        {/* Offer card */}
        <Card className="mb-6 bg-white p-6">
          <div className="mb-4">
            <h2 className="mb-2 text-lg font-semibold text-forest-900">
              {offer.product}
            </h2>
            <p className="text-sm text-forest-600">
              Suggested from the answers you gave. Not a recommendation of any product.
            </p>
          </div>

          {/* Benefits */}
          <div className="mb-6 space-y-2">
            {offer.benefits.map((benefit, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="mt-1 text-lime-700">✓</span>
                <span className="text-sm text-forest-700">{benefit}</span>
              </div>
            ))}
          </div>

          {/* Disclosure */}
          <div className="rounded-lg bg-forest-50 p-3">
            <p className="text-xs text-forest-600">
              <strong>Sponsored offer.</strong> <span className="font-semibold">Demo partner, fictional.</span> Finanz partners with {partner?.name ?? 'Demo partner'} to
              help you find products that fit. When you apply, Finanz earns a
              referral fee; this doesn&apos;t change your pricing.{' '}
              <span className="font-semibold">Your data is never shared without your consent.</span>
            </p>
          </div>
        </Card>

        {/* Unlock gate: an offer shows only after its path is complete (MASTER_PROMPT §8.4) */}
        {hydrated && !unlocked && nextLesson && (
          <Card className="mb-4 bg-white p-4 text-center">
            <p className="text-sm text-forest-700">Finish this learning path to unlock the offer.</p>
            <Link href={`/lesson/${nextLesson}`} className="mt-2 inline-block text-sm font-semibold text-lime-700 underline">
              Continue your path
            </Link>
          </Card>
        )}

        {/* Equal-weight CTAs */}
        <div className="space-y-3">
          <Button
            onClick={handleProceed}
            disabled={loading || !unlocked}
            className="w-full border-2 border-forest-900 bg-white font-semibold text-forest-900 hover:bg-forest-50"
            size="lg"
          >
            {loading ? 'Opening...' : 'Compare offer'}
          </Button>

          <Button
            onClick={handleDecline}
            variant="outline"
            className="w-full border-2 border-forest-900 bg-white font-semibold text-forest-900 hover:bg-forest-50"
            size="lg"
          >
            Not now
          </Button>
        </div>

        {/* Footer note */}
        <p className="mt-6 text-center text-xs text-forest-600">
          <Link href="/about" className="text-lime-700 hover:underline">
            How Finanz makes money
          </Link>
        </p>
      </div>
    </div>
  );
}
