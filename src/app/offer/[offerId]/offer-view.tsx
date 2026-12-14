"use client";

import { useState } from "react";
import { notFound, useRouter } from "next/navigation";
import { getOffer, getPartner, offerEligible } from "@/content/offers";
import { PATH_LESSONS } from "@/content/lessons";
import { useAppStore } from "@/lib/store/app-store";
import { useHydrated } from "@/lib/store/use-hydrated";
import { Suspense } from "react";
import { Callout, DisclosureLine, EmojiList, Emoji, FzButton, SponsoredTag } from "@/components/fz";
import Link from "next/link";
import { X } from "lucide-react";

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

  // Lesson-card layout with the sponsored tag and equal-weight choices (MASTER_PROMPT_V2 §9.14).
  const lockedReason =
    hydrated && offer.category === "credit_card"
      ? "Credit applications are unavailable in this demonstration. You can continue learning about credit."
      : hydrated && offer.category !== "credit_card" && (!isAdult || !stage || stage === "student")
        ? "This fictional referral is available to adult workers. Everyone can continue learning."
        : null;

  return (
    <main className="flex min-h-dvh flex-col bg-surface px-5 pb-8 pt-4 text-ink">
      <div className="flex items-center gap-3">
        <button type="button" onClick={handleDecline} className="grid size-9 place-items-center rounded-full bg-chip">
          <X className="size-[18px]" aria-hidden />
          <span className="sr-only">Close</span>
        </button>
        <SponsoredTag />
      </div>

      <div className="mt-6 flex flex-1 flex-col gap-5">
        <div className="flex flex-col items-center gap-4 text-center">
          <Emoji name="seedling" size={96} />
          <h1 className="text-[15px] font-semibold text-ink-3">{partner?.name ?? "Demo partner"}</h1>
          <h2 className="text-[28px] font-bold leading-[34px] tracking-[-0.01em] text-ink">
            Ready to start your first SIP for real?
          </h2>
        </div>

        <Callout>
          {partner?.name ?? "Demo partner"} (demo partner) can help you open an account. Finanz is paid a referral fee by the
          partner. You never pay Finanz.
        </Callout>

        <section aria-labelledby="next-steps" className="flex flex-col gap-3">
          <h2 id="next-steps" className="text-[20px] font-bold text-ink">
            What happens next
          </h2>
          <EmojiList
            items={[
              { icon: "mobile-phone", text: "KYC with your PAN and an Aadhaar OTP" },
              { icon: "bank", text: "A bank check" },
              { icon: "calendar", text: "You pick your own SIP date" },
            ]}
          />
        </section>

        <p className="text-[15px] leading-6 text-ink-2">
          A fictional example for learning. This is not advice or a recommendation. {offer.product}.
        </p>

        {hydrated && !unlocked && nextLesson ? (
          <div className="rounded-card bg-callout p-4 text-center">
            <p className="text-[15px] text-forest">Finish this learning path to unlock the offer.</p>
            <Link href={`/lesson/${nextLesson}`} className="mt-2 inline-block text-[15px] font-semibold text-grass underline underline-offset-4">
              Continue your path
            </Link>
          </div>
        ) : null}
        {lockedReason ? <p className="text-[15px] text-ink-2">{lockedReason}</p> : null}
      </div>

      {/* Equal weight: both choices are the same size and style. */}
      <div className="mt-6 flex flex-col gap-3">
        <FzButton className="w-full" onClick={handleProceed} disabled={loading || !unlocked}>
          {loading ? "Opening…" : "Continue to partner"}
        </FzButton>
        <FzButton variant="secondary" className="w-full" onClick={handleDecline}>
          Not now
        </FzButton>
        <DisclosureLine />
      </div>
    </main>
  );
}
