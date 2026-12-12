'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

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

type KYCStep =
  | 'digilocker'
  | 'penny_drop'
  | 'esign'
  | 'sip_funding'
  | 'completed';

export default function PartnerKYCPage({
  params: { partnerId, ref },
}: {
  params: { partnerId: string; ref: string };
}) {
  const router = useRouter();
  const [step, setStep] = useState<KYCStep>('digilocker');
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Partner config
  const partners: Record<string, { name: string; color: string }> = {
    'peepal-invest': { name: 'Peepal Invest', color: '#4F7C00' },
    'nilgiri-markets': { name: 'Nilgiri Markets', color: '#1D3557' },
    'tulsi-bank': { name: 'Tulsi Bank', color: '#8B4513' },
  };

  const partner = partners[partnerId] || { name: 'Partner', color: '#17380E' };

  const steps: { key: KYCStep; label: string }[] = [
    { key: 'digilocker', label: 'Verify identity' },
    { key: 'penny_drop', label: 'Verify bank' },
    { key: 'esign', label: 'Sign documents' },
    { key: 'sip_funding', label: 'Fund SIP' },
    { key: 'completed', label: 'Done' },
  ];

  const stepIndex = steps.findIndex((s) => s.key === step);

  const handleOTPSubmit = async () => {
    setError(null);

    if (otp !== '123456') {
      setError('Invalid OTP. Try 123456 for demo.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setOtp('');
      setStep('penny_drop');
      setLoading(false);
    }, 800);
  };

  const handlePennyDrop = async () => {
    setLoading(true);
    setTimeout(() => {
      setStep('esign');
      setLoading(false);
    }, 800);
  };

  const handleESign = async () => {
    setLoading(true);
    setTimeout(() => {
      setStep('sip_funding');
      setLoading(false);
    }, 800);
  };

  const handleFundSIP = async () => {
    setLoading(true);
    setTimeout(async () => {
      // Send postback to Finanz
      try {
        // The simulator signs the postback on the server (the secret never reaches the browser).
        const res = await fetch('/api/simulator/partner-event', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ref, event: 'activated' }),
        });

        if (!res.ok) {
          throw new Error(`Partner postback failed with HTTP ${res.status}`);
        }

        setStep('completed');
        // Redirect to done screen after 2s
        setTimeout(() => {
          router.push(`/done/${ref}`);
        }, 2000);
      } catch (err) {
        // Visible failure, never silent (CLAUDE.md: never fail silently).
        console.error('Partner postback error:', err);
        setError('We could not confirm the account with Finanz. Please try again.');
      }
      setLoading(false);
    }, 800);
  };

  const handleExit = () => {
    router.push('/home');
  };

  return (
    <div className="flex min-h-screen flex-col items-center bg-forest-50 px-4 py-8">
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="mb-6 text-center">
          <div className="mb-2 text-sm text-forest-700">Setting up account with</div>
          <h1 className="text-2xl font-bold" style={{ color: partner.color }}>
            {partner.name}
          </h1>
        </div>

        {/* Progress bar */}
        <div className="mb-6">
          <div className="mb-2 flex justify-between text-xs text-forest-600">
            <span>
              Step {stepIndex + 1} of {steps.length}
            </span>
            <span>{Math.round(((stepIndex + 1) / steps.length) * 100)}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-forest-200">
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
                i <= stepIndex
                  ? 'text-forest-900 font-semibold'
                  : 'text-forest-400'
              }`}
            >
              {i < stepIndex && <span className="mr-2">✓</span>}
              {s.label}
            </div>
          ))}
        </div>

        {/* Step content */}
        <Card className="mb-6 bg-white p-6">
          {step === 'digilocker' && (
            <div>
              <h2 className="mb-4 text-lg font-semibold text-forest-900">
                Verify your identity
              </h2>
              <p className="mb-4 text-sm text-forest-600">
                We&apos;ve sent a one-time password to your registered DigiLocker account.
              </p>
              <input
                type="text"
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value.slice(0, 6))}
                className="mb-2 w-full rounded-lg border border-forest-300 px-3 py-2 text-center text-lg tracking-widest focus:border-lime-600 focus:outline-none"
                maxLength={6}
                disabled={loading}
              />
              <p className="text-xs text-forest-500">Demo: use 123456</p>
              {error && (
                <p className="mt-2 text-sm text-red-600">{error}</p>
              )}
            </div>
          )}

          {step === 'penny_drop' && (
            <div>
              <h2 className="mb-4 text-lg font-semibold text-forest-900">
                Verify your bank account
              </h2>
              <p className="mb-4 text-sm text-forest-600">
                We&apos;ll deposit ₹1 into your account. Please confirm the amount in your bank app.
              </p>
              <div className="rounded-lg bg-forest-50 p-4">
                <div className="font-mono text-sm text-forest-700">
                  Waiting for ₹1 deposit...
                </div>
              </div>
            </div>
          )}

          {step === 'esign' && (
            <div>
              <h2 className="mb-4 text-lg font-semibold text-forest-900">
                Review & sign
              </h2>
              <p className="mb-4 text-sm text-forest-600">
                Please review the account agreement and sign with your registered mobile number.
              </p>
              <div className="rounded-lg bg-forest-50 p-4">
                <div className="mb-3 text-xs font-semibold text-forest-700">
                  ACCOUNT AGREEMENT
                </div>
                <div className="max-h-32 overflow-y-auto text-xs text-forest-600">
                  <p className="mb-2">
                    1. I authorize {partner.name} to open a brokerage account in my name.
                  </p>
                  <p className="mb-2">
                    2. I consent to receiving communications via email and SMS.
                  </p>
                  <p>
                    3. I have read and accept the terms of service.
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === 'sip_funding' && (
            <div>
              <h2 className="mb-4 text-lg font-semibold text-forest-900">
                Fund your first SIP
              </h2>
              <p className="mb-4 text-sm text-forest-600">
                Set up automatic monthly investments in mutual funds.
              </p>
              <div className="space-y-2">
                <div className="rounded-lg bg-forest-50 p-3">
                  <div className="text-sm font-semibold text-forest-900">
                    Monthly amount
                  </div>
                  <div className="text-lg font-bold text-lime-600">₹5,000</div>
                </div>
                <div className="rounded-lg bg-forest-50 p-3">
                  <div className="text-sm font-semibold text-forest-900">
                    Fund
                  </div>
                  <div className="text-sm text-forest-700">Nifty 50 Direct Plan</div>
                </div>
              </div>
            </div>
          )}

          {step === 'completed' && (
            <div className="text-center">
              <div className="mb-4 text-5xl">✓</div>
              <h2 className="mb-2 text-lg font-semibold text-forest-900">
                Account active
              </h2>
              <p className="text-sm text-forest-600">
                Your SIP is now running. Redirecting...
              </p>
            </div>
          )}
        </Card>

        {/* CTA buttons */}
        <div className="space-y-3">
          {step !== 'completed' && (
            <Button
              onClick={
                step === 'digilocker'
                  ? handleOTPSubmit
                  : step === 'penny_drop'
                    ? handlePennyDrop
                    : step === 'esign'
                      ? handleESign
                      : handleFundSIP
              }
              disabled={
                loading ||
                (step === 'digilocker' && otp.length !== 6)
              }
              className="w-full bg-lime-600 text-white hover:bg-lime-700"
              size="lg"
            >
              {loading ? 'Processing...' : 'Next'}
            </Button>
          )}

          <Button
            onClick={handleExit}
            variant="outline"
            className="w-full border-forest-300 text-forest-700 hover:bg-forest-100"
            size="lg"
          >
            {step === 'completed' ? 'Close' : 'Exit'}
          </Button>
        </div>
      </div>
    </div>
  );
}
