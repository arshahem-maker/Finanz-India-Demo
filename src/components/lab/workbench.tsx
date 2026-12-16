"use client";

import { RadarPhone } from "@/features/radar/phone";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { startTransition, useOptimistic } from "react";

import { SegmentedControl } from "@/components/fz/segmented-control";
import {
  encodeScenario,
  PRESETS,
  SWITCHES,
  type LabMarket,
  type ParseIssue,
  type PresetId,
  type Scenario,
  type SwitchId,
} from "@/lib/lab/scenario";

const describeIssue = (issue: ParseIssue): string => {
  switch (issue.kind) {
    case "unknown_preset":
      return `"${issue.value}" is not a lab preset. The default is shown.`;
    case "invalid_clock":
      return `"${issue.value}" is not a calendar date. The default clock is used.`;
    case "invalid_seed":
      return `"${issue.value}" is not a valid seed. The default is used.`;
    case "conflict":
      return `${SWITCHES[issue.switches[0]].label} and ${SWITCHES[issue.switches[1]].label} cannot be on together. The second is turned off.`;
  }
};

/**
 * The lab workbench. Every control only changes the scenario in the URL. Nothing here reads or writes a learner's
 * record, calls a provider, or places a call. The banner says so on every screen.
 */
export function LabWorkbench({
  market,
  scenario,
  issues,
}: {
  market: LabMarket;
  scenario: Scenario;
  issues: ParseIssue[];
}) {
  const router = useRouter();
  const phone = useSearchParams().get("view") === "phone";
  // Show the change at once. The address bar and the server render catch up a moment later.
  const [shown, showNext] = useOptimistic(scenario, (_current: Scenario, next: Scenario) => next);
  const go = (next: Scenario) =>
    startTransition(() => {
      showNext(next);
      router.replace(`?${encodeScenario(next).toString()}`, { scroll: false });
    });
  const presets = (Object.keys(PRESETS) as PresetId[]).filter(
    (id) => PRESETS[id].market === market,
  );

  if (phone)
    return (
      <main>
        <RadarPhone market={market} lab />
      </main>
    );
  return (
    <main className="mx-auto max-w-[720px] space-y-6 px-5 pt-6 pb-12">
      <div
        role="note"
        className="rounded-card border-forest text-forest-900 border bg-lime-100 p-3 text-sm"
      >
        Simulation. Sample data only. No learner record is read or changed, and nothing is sent to a
        provider.
      </div>

      <header>
        <h1 className="text-ink text-[24px] font-bold">
          Lab · {market === "it" ? "Italia" : "India"}
        </h1>
        <p className="text-ink-500 mt-1 text-sm">
          The scenario is kept in the address bar, so you can share it. Only public preset IDs and
          plain values are written.
        </p>
        <Link
          className="text-forest-900 inline-flex min-h-11 items-center underline"
          href={`/lab/${market}?${encodeScenario(shown)}&view=phone`}
        >
          {market === "it" ? "Apri telefono" : "Open phone"}
        </Link>
      </header>

      <section aria-labelledby="preset-heading" className="space-y-2">
        <h2 id="preset-heading" className="text-ink text-[18px] font-bold">
          Preset
        </h2>
        <SegmentedControl
          label="Preset"
          options={presets.map((id) => ({ value: id, label: PRESETS[id].label }))}
          value={shown.preset}
          onChange={(preset) => go({ ...shown, preset, market: PRESETS[preset].market })}
        />
      </section>

      <section aria-labelledby="switch-heading" className="space-y-2">
        <h2 id="switch-heading" className="text-ink text-[18px] font-bold">
          Switches
        </h2>
        <ul className="space-y-2">
          {(Object.keys(SWITCHES) as SwitchId[]).map((id) => (
            <li key={id}>
              <label className="text-ink flex min-h-11 items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  className="size-5"
                  checked={shown.switches[id]}
                  onChange={(event) =>
                    go({
                      ...shown,
                      switches: { ...shown.switches, [id]: event.target.checked },
                    })
                  }
                />
                {SWITCHES[id].label}
              </label>
            </li>
          ))}
        </ul>
      </section>

      {issues.length > 0 ? (
        <section aria-labelledby="issue-heading" className="space-y-2">
          <h2 id="issue-heading" className="text-ink text-[18px] font-bold">
            Notes on this scenario
          </h2>
          <ul className="text-ink-500 list-disc space-y-1 pl-5 text-sm">
            {issues.map((issue, index) => (
              <li key={index}>{describeIssue(issue)}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <footer className="flex flex-wrap items-center gap-4 text-sm">
        <Link href={`/lab/${market}`} className="text-forest-900 font-semibold underline">
          Reset to defaults
        </Link>
        <span className="text-ink-500 break-all">?{encodeScenario(shown).toString()}</span>
      </footer>
    </main>
  );
}
