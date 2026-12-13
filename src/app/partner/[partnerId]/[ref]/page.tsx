"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getPartner, OFFERS } from "@/content/offers";
import { reportPartnerEvent } from "@/lib/lead-client";

/**
 * /partner/[partnerId]/[ref] — Partner KYC simulator
 *
 * Demonstrates a simplified partner onboarding flow:
 * 1. DigiLocker OTP verification (simulated, OTP: 123456)
 * 2. Penny drop verification (₹1 transfer)
 * 3. e-Signature (simulated)
 * 4. First SIP funding
 * 5. Postback to Finanz
 */

type KYCStep = "digilocker" | "penny_drop" | "esign" | "sip_funding" | "completed";

export default function PartnerKYCPage({
  params,
}: {
  params: Promise<{ partnerId: string; ref: string }>;
}) {
  const { partnerId, ref } = use(params);
  const router = useRouter();
  const [step, setStep] = useState<KYCStep>("digilocker");
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [acknowledged, setAcknowledged] = useState(false);
  const [ackAttempt, setAckAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    reportPartnerEvent(ref, "handed_off")
      .then(() => { if (active) { setAcknowledged(true); setError(null); } })
      .catch(() => { if (active) setError("The simulated partner did not confirm receipt. Try again."); });
    return () => { active = false; };
  }, [ref, ackAttempt]);

  const partner = getPartner(partnerId);
  const offer = Object.values(OFFERS).find((o) => o.partnerId === partnerId);
  const partnerName = partner?.name ?? "Demo partner";

  const steps: { key: KYCStep; label: string }[] = [
    { key: "digilocker", label: "Verify identity" },
    { key: "penny_drop", label: "Verify bank" },
    { key: "esign", label: "Sign documents" },
    { key: "sip_funding", label: "Fund SIP" },
    { key: "completed", label: "Done" },
  ];

  const stepIndex = steps.findIndex((s) => s.key === step);

  const handleOTPSubmit = async () => {
    setError(null);
    setLoading(true);
    try {
      await reportPartnerEvent(ref, "kyc_started");
      setStep("penny_drop");
    } catch (err) {
      console.error("KYC start error:", err);
      setError(err instanceof Error ? err.message : "Could not start verification.");
    } finally {
      setLoading(false);
    }
  };

  const handlePennyDrop = () => {
    setLoading(true);
    setTimeout(() => {
      setStep("esign");
      setLoading(false);
    }, 800);
  };

  const handleESign = () => {
    setLoading(true);
    setTimeout(() => {
      setStep("sip_funding");
      setLoading(false);
    }, 800);
  };

  const handleFundSIP = async () => {
    setError(null);
    setLoading(true);
    try {
      // The partner reports the account, then the first SIP. Each step is a signed postback in cloud mode.
      await reportPartnerEvent(ref, "account_opened");
      await reportPartnerEvent(ref, "activated");
      setStep("completed");
      setTimeout(() => router.push(`/done/${ref}`), 2000);
    } catch (err) {
      // Visible failure, never silent (CLAUDE.md: never fail silently).
      console.error("Partner postback error:", err);
      setError("We could not confirm the account with Finanz. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleExit = () => {
    router.push("/home");
  };

  return (
    <div className="bg-forest-50 flex min-h-screen flex-col items-center px-4 py-8">
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="mb-6 text-center">
          <div className="text-forest-700 mb-2 text-sm">Setting up account with</div>
          <h1 className="text-2xl font-bold" style={{ color: partner?.brandColor ?? "#17380E" }}>
            {partnerName}
          </h1>
          <p className="text-forest-700 mt-1 text-xs">
            Fictional partner simulation. No account is opened and no money moves.
          </p>
        </div>

        {/* Progress bar */}
        <div className="mb-6">
          <div className="text-forest-600 mb-2 flex justify-between text-xs">
            <span>
              Step {stepIndex + 1} of {steps.length}
            </span>
            <span>{Math.round(((stepIndex + 1) / steps.length) * 100)}%</span>
          </div>
          <div className="bg-forest-200 h-2 overflow-hidden rounded-full">
            <div
              className="h-full bg-lime-600 transition-all duration-500"
              style={{
                width: `${((stepIndex + 1) / steps.length) * 100}%`,
              }}
            />
          </div>
        </div>

        {/* Step labels */}
        <div className="mb-8 space-y-2">
          {steps.map((s, i) => (
            <div
              key={s.key}
              className={`text-sm ${
                i <= stepIndex ? "text-forest-900 font-semibold" : "text-forest-400"
              }`}
            >
              {i < stepIndex && <span className="mr-2">✓</span>}
              {s.label}
            </div>
          ))}
        </div>

        {/* Step content */}
        <Card className="mb-6 bg-white p-6">
          {step === "digilocker" && (
            <div>
              <h2 className="text-forest-900 mb-4 text-lg font-semibold">Verify your identity</h2>
              <p className="text-forest-600 mb-4 text-sm">
                This is a simulation. No identity check or message is sent. Never enter a real password or code.
              </p>
              {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
            </div>
          )}

          {step === "penny_drop" && (
            <div>
              <h2 className="text-forest-900 mb-4 text-lg font-semibold">
                Verify your bank account
              </h2>
              <p className="text-forest-600 mb-4 text-sm">
                A real provider may verify a bank account. This simulation sends no deposit.
              </p>
              <div className="bg-forest-50 rounded-lg p-4">
                <div className="text-forest-700 font-mono text-sm">Example verification only</div>
              </div>
            </div>
          )}

          {step === "esign" && (
            <div>
              <h2 className="text-forest-900 mb-4 text-lg font-semibold">Review & sign</h2>
              <p className="text-forest-600 mb-4 text-sm">
                Example agreement only. No signature or mobile number is collected.
              </p>
              <div className="bg-forest-50 rounded-lg p-4">
                <div className="text-forest-700 mb-3 text-xs font-semibold">ACCOUNT AGREEMENT</div>
                <div className="text-forest-600 max-h-32 overflow-y-auto text-xs">
                  <p className="mb-2">
                    1. A real application would ask for permission to open an account.
                  </p>
                  <p>2. I have read and accept the terms of service.</p>
                </div>
              </div>
              <label className="text-forest-900 mt-4 flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-1 h-4 w-4"
                />
                <span>I have read the agreement and I accept points 1 and 2. (Required)</span>
              </label>
              <label className="text-forest-900 mt-3 flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={marketing}
                  onChange={(e) => setMarketing(e.target.checked)}
                  className="mt-1 h-4 w-4"
                />
                <span>Optional: send me updates by email and SMS.</span>
              </label>
            </div>
          )}

          {step === "sip_funding" && (
            <div>
              <h2 className="text-forest-900 mb-4 text-lg font-semibold">Fund your first SIP</h2>
              <p className="text-forest-600 mb-4 text-sm">
                Set up automatic monthly investments in mutual funds.
              </p>
              <div className="space-y-2">
                <div className="bg-forest-50 rounded-lg p-3">
                  <div className="text-forest-900 text-sm font-semibold">Monthly amount</div>
                  <div className="text-lg font-bold text-lime-700">₹5,000</div>
                </div>
                <div className="bg-forest-50 rounded-lg p-3">
                  <div className="text-forest-900 text-sm font-semibold">Fund</div>
                  <div className="text-forest-700 text-sm">{offer?.product ?? "Demo product"}</div>
                </div>
              </div>
            </div>
          )}

          {step === "completed" && (
            <div className="text-center">
              <div className="mb-4 text-5xl">✓</div>
              <h2 className="text-forest-900 mb-2 text-lg font-semibold">Simulation complete</h2>
              <p className="text-forest-600 text-sm">This simulated journey is complete. No SIP was created.</p>
            </div>
          )}
        </Card>

        {/* CTA buttons */}
        <div className="space-y-3">
          {!acknowledged && error && <Button onClick={() => { setError(null); setAckAttempt((n) => n + 1); }} variant="outline" className="w-full">Retry confirmation</Button>}
          {step !== "completed" && (
            <Button
              onClick={
                step === "digilocker"
                  ? handleOTPSubmit
                  : step === "penny_drop"
                    ? handlePennyDrop
                    : step === "esign"
                      ? handleESign
                      : handleFundSIP
              }
              disabled={
                loading ||
                !acknowledged ||
                (step === "esign" && !agreed)
              }
              className="text-forest-900 w-full bg-lime-500 hover:bg-lime-400"
              size="lg"
            >
              {loading ? "Processing..." : "Next"}
            </Button>
          )}

          <Button
            onClick={handleExit}
            variant="outline"
            className="border-forest-300 text-forest-700 hover:bg-forest-100 w-full"
            size="lg"
          >
            {step === "completed" ? "Close" : "Exit"}
          </Button>
        </div>
      </div>
    </div>
  );
}
