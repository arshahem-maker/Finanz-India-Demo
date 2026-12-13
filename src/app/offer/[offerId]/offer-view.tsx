"use client";

import { useState } from "react";
import { notFound, useRouter } from "next/navigation";
import { getOffer, getPartner, offerEligible } from "@/content/offers";
import { PATH_LESSONS } from "@/content/lessons";
import { useAppStore } from "@/lib/store/app-store";
import { useHydrated } from "@/lib/store/use-hydrated";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Link from "next/link";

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
    <div className="bg-forest-50 flex min-h-screen items-center justify-center">
      <div className="text-center">
        <div className="text-forest-700 text-lg">Loading offer…</div>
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
  const isAdult = useAppStore((s) => s.isAdult);
  const stage = useAppStore((s) => s.answers.stage);
  const completedIds = new Set(Object.keys(progress).filter((id) => progress[id]?.completed));
  const unlocked = hydrated && offerEligible(offer, completedIds, isAdult, stage);
  const nextLesson = (PATH_LESSONS[offer.pathId] ?? []).find((id) => !completedIds.has(id));

  const handleProceed = () => {
    setLoading(true);
    // Navigate to handoff screen
    router.push(`/handoff/${offerId}`);
  };

  const handleDecline = () => {
    // Go back to home
    router.push("/home");
  };

  return (
    <div className="bg-forest-50 flex min-h-screen flex-col items-center px-4 py-8">
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="text-forest-700 mb-2 text-sm">Partner offer</div>
          <h1 className="text-forest-900 text-2xl font-bold">{partner?.name ?? "Demo partner"}</h1>
        </div>

        {/* Offer card */}
        <Card className="mb-6 bg-white p-6">
          <div className="mb-4">
            <h2 className="text-forest-900 mb-2 text-lg font-semibold">{offer.product}</h2>
            <p className="text-forest-600 text-sm">
              A fictional example for learning. This is not advice or a recommendation.
            </p>
          </div>

          {/* Benefits */}
          <div className="mb-6 space-y-2">
            {offer.benefits.map((benefit, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="mt-1 text-lime-700">✓</span>
                <span className="text-forest-700 text-sm">{benefit}</span>
              </div>
            ))}
          </div>

          {/* Disclosure */}
          <div className="bg-forest-50 rounded-lg p-3">
            <p className="text-forest-600 text-xs">
              <strong>Sponsored offer.</strong>{" "}
              <span className="font-semibold">Demo partner, fictional.</span> No partnership or account exists here. In a real arrangement Finanz could earn a fee. Review a real provider&apos;s costs and terms before deciding.{" "}
              <span className="font-semibold">Your data is never shared without your consent.</span>
            </p>
          </div>
        </Card>

        {/* Unlock gate: an offer shows only after its path is complete (MASTER_PROMPT §8.4) */}
        {hydrated && offer.category === "credit_card" && <p className="mb-4 text-sm text-forest-700">Credit applications are unavailable in this demonstration. You can continue learning about credit.</p>}
        {hydrated && offer.category !== "credit_card" && (!isAdult || !stage || stage === "student") && <p className="mb-4 text-sm text-forest-700">This fictional referral is available to adult workers. Everyone can continue learning.</p>}
        {hydrated && offer.category !== "credit_card" && !unlocked && nextLesson && (
          <Card className="mb-4 bg-white p-4 text-center">
            <p className="text-forest-700 text-sm">
              Finish this learning path to unlock the offer.
            </p>
            <Link
              href={`/lesson/${nextLesson}`}
              className="mt-2 inline-block text-sm font-semibold text-lime-700 underline"
            >
              Continue your path
            </Link>
          </Card>
        )}

        {/* Equal-weight CTAs */}
        <div className="space-y-3">
          <Button
            onClick={handleProceed}
            disabled={loading || !unlocked}
            className="border-forest-900 text-forest-900 hover:bg-forest-50 w-full border-2 bg-white font-semibold"
            size="lg"
          >
            {loading ? "Opening..." : unlocked ? "Explore example" : "Explore example (locked)"}
          </Button>

          <Button
            onClick={handleDecline}
            variant="outline"
            className="border-forest-900 text-forest-900 hover:bg-forest-50 w-full border-2 bg-white font-semibold"
            size="lg"
          >
            Not now
          </Button>
        </div>

        {/* Footer note */}
        <p className="text-forest-600 mt-6 text-center text-xs">
          <Link href="/about" className="text-lime-700 hover:underline">
            How Finanz makes money
          </Link>
        </p>
      </div>
    </div>
  );
}
