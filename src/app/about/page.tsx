import type { Metadata } from "next";
import Link from "next/link";

import { FACTS } from "@/content/facts";

export const metadata: Metadata = {
  title: "About · Finanz India (demo)",
  description:
    "The strategy behind the Finanz India prototype: the problem, the learner, the journey, the economics and the compliance.",
};

const PROBLEM_FACTS = ["F-08", "F-05", "F-04", "F-03", "F-01"] as const;

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="mt-12">
      <h2 id={id} className="font-display text-forest-900 text-2xl uppercase">
        {title}
      </h2>
      <div className="text-forest-800 mt-3 space-y-3 text-base leading-7">{children}</div>
    </section>
  );
}

/** /about — the strategy in one scroll (MASTER_PROMPT §8.13). Every statistic comes from the facts register. */
export default function AboutPage() {
  return (
    <main className="mx-auto max-w-2xl px-5 pt-10 pb-20">
      <p className="rounded-lg bg-amber-100 p-3 text-sm text-amber-900">
        Prototype, not an official Finanz release. Partners are fictional and labelled as such.
      </p>

      <h1 className="font-display text-forest-900 mt-8 text-4xl uppercase">
        From first salary to first SIP
      </h1>
      <p className="text-forest-800 mt-3 text-lg leading-7">
        A case-study prototype for launching Finanz in India. It shows how an education app can help
        first-salary Indians invest, without charging them, and earn from partners instead.
      </p>

      <Section id="problem" title="The problem">
        <ul className="list-disc space-y-2 pl-5">
          {PROBLEM_FACTS.map((id) => (
            <li key={id}>
              {FACTS[id].text}{" "}
              <span className="text-forest-600 text-sm">Source: {FACTS[id].source}.</span>
            </li>
          ))}
        </ul>
        <p>
          Brokers and fund houses do not lack sign-ups. They lack activated, persistent investors.
        </p>
      </Section>

      <Section id="segment" title="The learner">
        <p>
          First-salary Indians aged 21 to 27: final-year students with an offer, and people in their
          first three years of a formal job. They are comfortable in English, live in urban and
          tier-1 or tier-2 cities, and have usually never invested beyond FD, RD or family gold. We
          keep the user at 18 or over, so children&apos;s data rules do not apply.
        </p>
      </Section>

      <Section id="journey" title="Why this journey">
        <p>
          Onboarding asks three questions, then Home shows one next step. A lesson with a quiz comes
          before any offer. The offer appears only once the learning path is complete. Consent is
          granular and unticked by default. The partner steps are simulated, and each one is a
          signed postback, the same integration point a real partner would use.
        </p>
      </Section>

      <Section id="economics" title="How Finanz earns">
        <p>
          Finanz earns a fee per activated account from investing partners, and a fee per approved
          card from card partners. Nothing is charged to learners. Hearts refill through practice,
          never through payment.
        </p>
        <p className="bg-forest-50 rounded-lg p-3 text-sm">
          Assumptions, labelled: an investing CPA of ₹800 and a card CPA of ₹1,100. These are
          estimates for the case, not partner contracts. The Finanz Engine console shows them with
          their reasoning and lets you change them.
        </p>
      </Section>

      <Section id="compliance" title="Compliance by design">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Education only. No advice, no fund or stock picks, no return promises, no live prices.
          </li>
          <li>Every sponsored item is labelled, and every partner is fictional and labelled.</li>
          <li>
            Consent is granular, revocable and recorded. Data is shared only with that consent.
          </li>
          <li>
            Income is never shared with a partner. The console shows aggregates with a floor of
            five.
          </li>
          <li>
            Under India&apos;s DPDP Act, core obligations apply from 13 May 2027 (source: MeitY, Nov
            2025 notification). This prototype is built for that.
          </li>
        </ul>
      </Section>

      <Section id="simulated" title="What is simulated here">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Partner KYC, the penny drop, the e-signature and the SIP funding are simulated. Each
            step still sends a signed postback.
          </li>
          <li>
            The Finanz Engine data is synthetic and labelled. Live numbers come only from journeys
            that people actually complete.
          </li>
          <li>
            No payments, emails or messages are sent. Calendar files are real and can be imported.
          </li>
        </ul>
      </Section>

      <Section id="credits" title="Credits">
        <p>Prototype for the Finanz India case. Not an official Finanz release.</p>
        <ul className="list-disc space-y-2 pl-5 text-sm">
          <li>
            Emoji are Microsoft Fluent Emoji (3D), used under the MIT licence. Files are self-hosted
            in <code>public/emoji/</code>.
          </li>
          <li>
            Finanz reference screenshots and logos are used with Finanz&apos;s permission, only to
            compare fidelity. They are not part of the product.
          </li>
          <li>
            Fonts: Inter and Passion One, via Google Fonts (SIL Open Font License).
          </li>
        </ul>
        <p className="text-forest-600 text-sm">
          See the{" "}
          <Link href="/fidelity/board.html" className="underline">
            fidelity board
          </Link>{" "}
          for the side-by-side comparison, or{" "}
          <Link href="/start" className="underline">
            start the journey
          </Link>
          .
        </p>
      </Section>
    </main>
  );
}
