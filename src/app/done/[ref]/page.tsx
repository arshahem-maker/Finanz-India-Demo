"use client";

import { sharingSentences } from "@/lib/receipt";
import { use, useEffect, useMemo, useState } from "react";
import { getPartner } from "@/content/offers";
import type { LeadStatus } from "@/lib/lead-machine";
import { loadLead, type LeadView } from "@/lib/lead-client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check } from "lucide-react";

/**
 * /done/[ref] — Transaction timeline & nudge settings
 *
 * Displays:
 * - Journey timeline with 7 steps (created → handed_off → kyc_started → account_opened → activated)
 * - Calendar export (.ics) for first SIP date
 * - Nudge toggle (periodic investment reminders)
 */

type TimelineStep = {
  id: LeadStatus;
  label: string;
  timestamp?: Date;
  status: "completed" | "pending";
};

const STAGES: { id: LeadStatus; label: string }[] = [
  { id: "created", label: "Lead created" },
  { id: "handed_off", label: "Handed off to partner" },
  { id: "kyc_started", label: "KYC verification started" },
  { id: "account_opened", label: "Account opened" },
  { id: "activated", label: "First SIP activated" },
];

type LoadState =
  | { kind: "loading" }
  | { kind: "missing" }
  | { kind: "error"; message: string }
  | { kind: "ready"; lead: LeadView };

function StatusPanel({ title, body }: { title: string; body?: string }) {
  return (
    <div className="bg-forest-50 flex min-h-screen flex-col items-center justify-center px-4">
      <div role="status" className="w-full max-w-sm rounded-lg bg-white p-6 text-center">
        <h1 className="text-forest-900 text-xl font-bold">{title}</h1>
        {body && <p className="text-forest-600 mt-2 text-sm">{body}</p>}
      </div>
    </div>
  );
}

export default function DonePage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = use(params);
  const [exportedCal, setExportedCal] = useState(false);

  const [loadState, setLoadState] = useState<LoadState>({ kind: "loading" });

  useEffect(() => {
    let cancelled = false;
    loadLead(ref)
      .then((lead) => {
        if (!cancelled) setLoadState(lead ? { kind: "ready", lead } : { kind: "missing" });
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadState({
            kind: "error",
            message: err instanceof Error ? err.message : "Could not load your request.",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [ref]);

  // Built from the lead's real events. Stages not reached yet stay pending.
  const timeline = useMemo((): TimelineStep[] => {
    if (loadState.kind !== "ready") return [];
    const events = loadState.lead.events;
    return STAGES.map((stage) => {
      const hit = events.find((e) => e.to === stage.id);
      return {
        id: stage.id,
        label: stage.label,
        timestamp: hit ? new Date(hit.at) : undefined,
        status: hit ? "completed" : "pending",
      };
    });
  }, [loadState]);

  if (loadState.kind === "loading") {
    return <StatusPanel title="Loading your request…" />;
  }
  if (loadState.kind === "missing") {
    return (
      <StatusPanel
        title="We couldn't find this request"
        body="It may have been made on another device. Start from an offer to make a new request."
      />
    );
  }
  if (loadState.kind === "error") {
    return <StatusPanel title="Something went wrong" body={loadState.message} />;
  }
  const activated = loadState.lead.status === "activated";

  const firstSIPDate = timeline.find((s) => s.id === "activated")?.timestamp;

  const handleExportCalendar = () => {
    if (!firstSIPDate) return;

    // Generate .ics file
    const eventStart = firstSIPDate.toISOString().replace(/[-:]/g, "").split(".")[0];
    const eventEnd = new Date(firstSIPDate.getTime() + 60 * 60000)
      .toISOString()
      .replace(/[-:]/g, "")
      .split(".")[0];

    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Finanz India//NONSGML v1.0//EN
CALSCALE:GREGORIAN
METHOD:PUBLISH
BEGIN:VEVENT
DTSTART:${eventStart}Z
DTEND:${eventEnd}Z
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z
UID:finanz-demo-${crypto.randomUUID()}@finanz-india.local
CREATED:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z
DESCRIPTION:This event records a fictional demonstration.
LAST-MODIFIED:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z
SUMMARY:Finanz demo review
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    // Download as .ics
    const blob = new Blob([icsContent], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "finanz-demo-review.ics";
    link.click();
    URL.revokeObjectURL(url);

    setExportedCal(true);
    setTimeout(() => setExportedCal(false), 2000);
  };

  return (
    <div className="bg-forest-50 flex min-h-screen flex-col items-center px-4 py-8">
      <div className="w-full max-w-sm">
        {/* Success banner */}
        <div className="mb-8 rounded-lg bg-lime-50 p-4 text-center">
          <div className="mb-2 text-5xl">🎉</div>
          <h1 className="text-forest-900 text-2xl font-bold">
            {activated ? "Demo account activated" : "Request in progress"}
          </h1>
          <p className="text-forest-600 mt-2 text-sm">
            {activated
              ? "Simulated in this demo: no real account was opened and no money moved. Here's your journey:"
              : "Here's where your request stands:"}
          </p>
        </div>

        <Card className="mb-6 bg-white p-5">
          <h2 className="text-forest-900 font-semibold">Your simulation receipt</h2>
          <p className="text-forest-600 mt-2 text-sm">Fictional partner: {getPartner(loadState.lead.partnerId)?.name ?? "Demo partner"}.</p>
          {(() => {
            const sharing = sharingSentences(loadState.lead.sharing);
            return (
              <>
                <p className="text-forest-600 text-sm">{sharing.permitted}</p>
                <p className="text-forest-600 text-sm">{sharing.transmitted}</p>
                {sharing.integrity === "unexpected_field" && (
                  <p role="alert" className="text-danger text-sm">A detail was sent that you did not allow. Please report this to the demo team.</p>
                )}
              </>
            );
          })()}
          <p className="text-forest-600 text-sm">No real account or SIP was created, and no partner payment was received.</p>
          <p className="text-forest-600 mt-2 text-sm">A real commercial arrangement could pay Finanz a fee. This example does not.</p>
          <Link href="/profile/privacy" className="text-forest-700 mt-2 inline-block text-sm underline">Manage privacy</Link>
        </Card>
        {/* Timeline */}
        <Card className="mb-8 bg-white p-6">
          <h2 className="text-forest-900 mb-6 text-lg font-semibold">Simulated journey</h2>

          <div className="space-y-4">
            {timeline.map((step, idx) => (
              <div key={step.id} className="flex gap-4">
                {/* Timeline node */}
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full ${
                      step.status === "completed"
                        ? "bg-lime-600 text-white"
                        : "bg-forest-100 text-forest-600"
                    }`}
                  >
                    {step.status === "completed" ? <Check size={20} /> : <span>{idx + 1}</span>}
                  </div>
                  {idx < timeline.length - 1 && <div className="mt-2 h-12 w-0.5 bg-lime-600" />}
                </div>

                {/* Step content */}
                <div className="pt-1 pb-4">
                  <div className="text-forest-900 font-semibold">{step.label}</div>
                  <div className="text-forest-500 text-xs">
                    {step.timestamp
                      ? step.timestamp.toLocaleString("en-IN", {
                          timeZone: "Asia/Kolkata",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                        })
                      : "Waiting"}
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
            {exportedCal ? "✓ Calendar exported" : "📅 Export to calendar"}
          </Button>

          {/* Bonus lesson, unlocked once the first SIP is active (MASTER_PROMPT §9.2) */}
          {activated && (
            <Link href="/lesson/sip-when-markets-dip" className="block">
              <Card className="bg-lime-50 p-4 text-center">
                <div className="text-forest-900 font-semibold">Bonus unlocked</div>
                <div className="text-forest-700 mt-1 text-sm">
                  Your SIP survival guide: 4 minutes
                </div>
              </Card>
            </Link>
          )}

          {/* Reference */}
          <Card className="bg-forest-50 p-3 text-center">
            <div className="text-forest-600 text-xs">Reference code</div>
            <div className="text-forest-900 font-mono text-sm font-semibold">{ref}</div>
          </Card>

          {/* Close button */}
          <Button
            onClick={() => window.close()}
            variant="outline"
            className="border-forest-300 text-forest-700 hover:bg-forest-100 w-full"
            size="lg"
          >
            Close
          </Button>
        </div>

        {/* Next steps */}
        <div className="mt-8 rounded-lg bg-blue-50 p-4 text-sm text-blue-900">
          <div className="mb-2 font-semibold">Next steps</div>
          <ul className="space-y-1 text-xs">
            <li>✓ Confirmation is shown in your partner account (simulated)</li>
            <li>✓ SIP amount is set with the partner (₹5,000 is illustrative)</li>
            <li>✓ Track investments in your partner dashboard (simulated)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
