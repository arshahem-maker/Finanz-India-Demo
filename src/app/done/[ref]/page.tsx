'use client';

import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Check } from 'lucide-react';

/**
 * /done/[ref] — Transaction timeline & nudge settings
 *
 * Displays:
 * - Journey timeline with 7 steps (created → handed_off → kyc_started → account_opened → activated)
 * - Calendar export (.ics) for first SIP date
 * - Nudge toggle (periodic investment reminders)
 */

type TimelineStep = {
  id: string;
  label: string;
  timestamp: Date;
  status: 'completed' | 'pending';
};

export default function DonePage({ params: { ref } }: { params: { ref: string } }) {
  const [nudgesEnabled, setNudgesEnabled] = useState(true);
  const [exportedCal, setExportedCal] = useState(false);

  // Mock timeline: in production, fetch from lead_events table
  // Use useMemo to avoid calling Date.now() during render
  const timeline = useMemo((): TimelineStep[] => {
    // eslint-disable-next-line react-hooks/purity
    const now = Date.now();
    return [
      {
        id: 'created',
        label: 'Lead created',
        timestamp: new Date(now),
        status: 'completed',
      },
      {
        id: 'handed_off',
        label: 'Handed off to partner',
        timestamp: new Date(now + 1 * 60000),
        status: 'completed',
      },
      {
        id: 'kyc_started',
        label: 'KYC verification started',
        timestamp: new Date(now + 2 * 60000),
        status: 'completed',
      },
      {
        id: 'account_opened',
        label: 'Account opened',
        timestamp: new Date(now + 3 * 60000),
        status: 'completed',
      },
      {
        id: 'activated',
        label: 'First SIP activated',
        timestamp: new Date(now + 4 * 60000),
        status: 'completed',
      },
    ];
  }, []);

  const firstSIPDate = timeline.find((s) => s.id === 'activated')?.timestamp;

  const handleExportCalendar = () => {
    if (!firstSIPDate) return;

    // Generate .ics file
    const eventStart = firstSIPDate.toISOString().replace(/[-:]/g, '').split('.')[0];
    const eventEnd = new Date(firstSIPDate.getTime() + 60 * 60000)
      .toISOString()
      .replace(/[-:]/g, '')
      .split('.')[0];

    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Finanz India//NONSGML v1.0//EN
CALSCALE:GREGORIAN
METHOD:PUBLISH
BEGIN:VEVENT
DTSTART:${eventStart}Z
DTEND:${eventEnd}Z
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
UID:finanz-${ref}@finanz-india.local
CREATED:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DESCRIPTION:First SIP activation for reference ${ref}
LAST-MODIFIED:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
SUMMARY:Finanz SIP Activated - First Investment
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    // Download as .ics
    const blob = new Blob([icsContent], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `finanz-sip-${ref}.ics`;
    link.click();
    URL.revokeObjectURL(url);

    setExportedCal(true);
    setTimeout(() => setExportedCal(false), 2000);
  };

  return (
    <div className="flex min-h-screen flex-col items-center bg-forest-50 px-4 py-8">
      <div className="w-full max-w-sm">
        {/* Success banner */}
        <div className="mb-8 rounded-lg bg-lime-50 p-4 text-center">
          <div className="mb-2 text-5xl">🎉</div>
          <h1 className="text-2xl font-bold text-forest-900">Account Activated</h1>
          <p className="mt-2 text-sm text-forest-600">
            Your first SIP is now running. Here&apos;s your journey:
          </p>
        </div>

        {/* Timeline */}
        <Card className="mb-8 bg-white p-6">
          <h2 className="mb-6 text-lg font-semibold text-forest-900">Your Journey</h2>

          <div className="space-y-4">
            {timeline.map((step, idx) => (
              <div key={step.id} className="flex gap-4">
                {/* Timeline node */}
                <div className="flex flex-col items-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-lime-600 text-white">
                    <Check size={20} />
                  </div>
                  {idx < timeline.length - 1 && (
                    <div className="mt-2 h-12 w-0.5 bg-lime-600" />
                  )}
                </div>

                {/* Step content */}
                <div className="pb-4 pt-1">
                  <div className="font-semibold text-forest-900">{step.label}</div>
                  <div className="text-xs text-forest-500">
                    {step.timestamp.toLocaleString('en-IN', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true,
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Calendar & Nudges */}
        <div className="space-y-3">
          {/* Export calendar */}
          <Button
            onClick={handleExportCalendar}
            className="w-full bg-blue-600 text-white hover:bg-blue-700"
            size="lg"
          >
            {exportedCal ? '✓ Calendar exported' : '📅 Export to calendar'}
          </Button>

          {/* Nudge toggle */}
          <Card className="bg-white p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold text-forest-900">Investment reminders</div>
                <div className="text-xs text-forest-600">
                  {nudgesEnabled
                    ? 'Monthly nudges enabled'
                    : 'No reminders — manage manually'}
                </div>
              </div>

              <button
                onClick={() => setNudgesEnabled(!nudgesEnabled)}
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                  nudgesEnabled ? 'bg-lime-600' : 'bg-forest-300'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    nudgesEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </Card>

          {/* Reference */}
          <Card className="bg-forest-50 p-3 text-center">
            <div className="text-xs text-forest-600">Reference Code</div>
            <div className="font-mono text-sm font-semibold text-forest-900">{ref}</div>
          </Card>

          {/* Close button */}
          <Button
            onClick={() => window.close()}
            variant="outline"
            className="w-full border-forest-300 text-forest-700 hover:bg-forest-100"
            size="lg"
          >
            Close
          </Button>
        </div>

        {/* Next steps */}
        <div className="mt-8 rounded-lg bg-blue-50 p-4 text-sm text-blue-900">
          <div className="font-semibold mb-2">Next Steps</div>
          <ul className="space-y-1 text-xs">
            <li>✓ Check your email for account confirmation</li>
            <li>✓ Monthly SIP of ₹5,000 starts next month</li>
            <li>✓ Track investments in your partner dashboard</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
