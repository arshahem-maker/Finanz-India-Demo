"use client";

import Link from "next/link";
import { useState } from "react";
import { PaydayRehearsal } from "@/components/tools/tools-screens";
import { Button } from "@/components/ui/button";

/** A self-contained walkthrough. No lead, session, event or lesson progress is created. */
export default function PreviewPage() {
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState("first_sip");
  const [stage, setStage] = useState("first_job");
  const next = () => { setStep((s) => Math.min(s + 1, 6)); window.scrollTo(0, 0); };
  return (
    <main className="bg-forest-50 min-h-dvh px-4 py-8">
      <div className="mx-auto max-w-md space-y-5">
        <p className="text-forest-700 text-sm font-semibold">Finanz India · fictional preview · {step + 1} of 7</p>
        {step === 0 && <section className="space-y-4">
          <h1 className="font-display text-forest-900 text-4xl uppercase">Your first salary is here. Now what?</h1>
          <p>Try a private example. Nothing is saved or sent to a partner.</p>
          <label className="block text-sm font-semibold">What would you like help with?
            <select className="mt-1 block w-full rounded-lg border p-3" value={goal} onChange={(e) => setGoal(e.target.value)}>
              <option value="first_sip">Starting to invest</option><option value="salary">Managing my salary</option><option value="safety">Building a buffer</option><option value="credit">Understanding credit</option>
            </select>
          </label>
          <label className="block text-sm font-semibold">Where are you in your journey?
            <select className="mt-1 block w-full rounded-lg border p-3" value={stage} onChange={(e) => setStage(e.target.value)}>
              <option value="first_job">First job</option><option value="student">Student</option><option value="working">Already working</option><option value="other">Self-employed</option>
            </select>
          </label>
        </section>}
        {step === 1 && <section className="space-y-3"><h1 className="font-display text-forest-900 text-4xl uppercase">Your next step</h1><p>Explore how a surprise expense can change a monthly plan. It takes about two minutes.</p><p className="text-sm">Your choices are nothing you enter here is saved after this preview.</p></section>}
        {step === 2 && <section className="space-y-4"><h1 className="font-display text-forest-900 text-4xl uppercase">A month can change</h1><PaydayRehearsal /></section>}
        {step === 3 && <section className="space-y-3"><h1 className="font-display text-forest-900 text-4xl uppercase">You can take your time</h1><p>Pausing future instalments does not sell units you already own. Consider your expenses and emergency needs before deciding what to do next.</p><Link className="block underline" href="/start">Continue learning instead</Link></section>}
        {step === 4 && <section className="space-y-3"><h1 className="font-display text-forest-900 text-4xl uppercase">Explore a fictional platform</h1><p>Peepal Invest is an invented example. A real investment can lose value and fees vary by provider.</p><p>In a real partnership, Finanz might receive a fee. This preview has no financial partner and makes no recommendation.</p><Link className="block w-full rounded-lg border border-forest-900 py-3 text-center font-semibold text-forest-900" href="/start">Not now, keep learning</Link></section>}
        {step === 5 && <section className="space-y-3"><h1 className="font-display text-forest-900 text-4xl uppercase">Before you continue</h1><p>Continuing shows a fictional acknowledgement. No profile details are shared, no application is made and no real account is opened.</p><Link className="block w-full rounded-lg border border-forest-900 py-3 text-center font-semibold text-forest-900" href="/start">Cancel and keep learning</Link></section>}
        {step === 6 && <section className="space-y-3"><h1 className="font-display text-forest-900 text-4xl uppercase">Preview complete</h1><p>Fictional partner: Peepal Invest. Profile details shared: none. Account opened: none. Partner payment: none.</p><p>Your choices and progress in this preview were not saved.</p><Link className="block font-semibold underline" href="/start">Start your own learning journey</Link></section>}
        {step < 6 && <Button onClick={next} className="w-full bg-lime-500 text-forest-900" size="lg">{step === 4 ? "Review the simulation" : step === 5 ? "Show example receipt" : "Continue"}</Button>}
        {step > 0 && step < 6 && <button className="text-forest-700 underline" onClick={() => setStep(step - 1)}>Back</button>}
      </div>
    </main>
  );
}
