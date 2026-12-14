"use client";

import { useState } from "react";
import {
  Callout,
  CardGrid,
  ChartCard,
  ChoiceCard,
  DisclosureLine,
  EmojiList,
  FeedbackSheet,
  FzButton,
  FullScreenMoment,
  HomeTile,
  JourneyCard,
  NumberedCard,
  ProgressBar,
  QuizGroup,
  QuizPill,
  SponsoredTag,
  StatPill,
  StoryBubble,
  TopBar,
  TabBar,
  Emoji,
  fzToast,
  type QuizState,
} from "@/components/fz";

// Component gallery for MASTER_PROMPT_V2 §8. Demo data only; the route serves no user data.
const QUIZ = [
  { id: "a", text: "Inflation" },
  { id: "b", text: "Interest" },
  { id: "c", text: "UPI fees" },
];

export default function FzKitchenSink() {
  const [choice, setChoice] = useState<string | null>(null);
  const [goal, setGoal] = useState("invest");
  const [answered, setAnswered] = useState(false);
  const [sheet, setSheet] = useState(false);
  const states: Record<string, QuizState> =
    answered && choice ? { [choice]: choice === "a" ? "correct" : "wrong", a: "correct" } : {};

  return (
    <main className="mx-auto flex max-w-[430px] flex-col gap-10 bg-surface pb-32 text-ink">
      <TopBar title="Components" hearts={5} kiwis={18000} />

      <Section title="Buttons">
        <FzButton>Continue</FzButton>
        <FzButton variant="secondary">Not now</FzButton>
        <FzButton variant="dark">Got it</FzButton>
        <FzButton loading>Loading</FzButton>
        <FzButton disabled>Disabled</FzButton>
      </Section>

      <Section title="Stats and progress">
        <StatPill icon="kiwi" value={18000} label="kiwis" />
        <ProgressBar value={0.4} />
      </Section>

      <Section title="Stories">
        <div className="flex snap-x gap-4 overflow-x-auto">
          <StoryBubble label="Your news" icon="newspaper" tint="mint" badge />
          <StoryBubble label="Curiosity" icon="crystal-ball" tint="peach" />
          <StoryBubble label="Top & Flop" icon="top-hat" tint="lilac" seen />
          <StoryBubble label="Global" icon="globe-asia" tint="sky" />
        </div>
      </Section>

      <Section title="Home">
        <JourneyCard title="Your personal path" caption="Lesson 3 of 16 · 5 min" buttonLabel="Start your journey!" href="/lesson/welcome-to-finanz" />
        <div className="flex gap-3">
          <HomeTile href="/home" icon="fire" label="Streak" badge={<span className="rounded-pill bg-chip px-2 py-0.5 text-[14px] font-bold">7 <Emoji name="fire" size={16} /></span>} />
          <HomeTile href="/review" icon="brain" label="Review" />
          <HomeTile href="/kiwi-party" icon="balloon" label="Kiwi party" />
        </div>
      </Section>

      <Section title="Lesson parts">
        <QuizPill />
        <Callout variant="fact" source="SEBI Investor Survey 2025">
          63% of Indian households know at least one market product.
        </Callout>
        <EmojiList
          items={[
            { icon: "money-bag", text: "Investing is important" },
            { icon: "light-bulb", text: "You need to learn to manage money" },
          ]}
        />
        <ol className="flex flex-col gap-3">
          <NumberedCard number={1} tone="blue">Inflation quietly shrinks idle money.</NumberedCard>
          <NumberedCard number={2} tone="yellow">A SIP is a habit, not a shortcut.</NumberedCard>
        </ol>
        <QuizGroup
          label="Quiz answers"
          options={QUIZ}
          selected={choice}
          states={states}
          onSelect={(id) => {
            setChoice(id);
            setAnswered(true);
            setSheet(true);
          }}
        />
        <FeedbackSheet
          open={sheet}
          correct={choice === "a"}
          explanation="Inflation is the rise in prices. Idle money buys less each year."
          onContinue={() => setSheet(false)}
        />
        <ChartCard
          tiles={[
            { value: "₹4.8 LAKH", caption: "You save", tone: "good" },
            { value: "₹11.4 LAKH", caption: "Invested", tone: "forest" },
          ]}
          series={[
            { label: "You save", tone: "good", dashed: true, points: [0, 12, 24, 36, 48] },
            { label: "Invested", tone: "forest", points: [0, 14, 30, 60, 114] },
          ]}
          footnote="Assumes a constant 8% a year to show how compounding works. Illustrative. Not a prediction."
        />
      </Section>

      <Section title="Onboarding cards">
        <CardGrid label="Goals">
          <ChoiceCard icon="top-hat" label="Investing" selected={goal === "invest"} onSelect={() => setGoal("invest")} />
          <ChoiceCard icon="evergreen-tree" label="Saving" selected={goal === "save"} onSelect={() => setGoal("save")} />
        </CardGrid>
        <ChoiceCard wide icon="seedling" label="I'm starting from zero" selected onSelect={() => undefined} />
      </Section>

      <Section title="Moments and feedback">
        <FullScreenMoment
          headline="Ready to begin?"
          body="Start your journey into money, the Indian way."
          illustration={<Emoji name="rocket" size={96} />}
          action={<FzButton className="w-full">Let&apos;s start!</FzButton>}
        />
        <div className="flex flex-wrap gap-3">
          <FzButton variant="secondary" onClick={() => fzToast("party-popper", "Kiwis added")}>
            Show toast
          </FzButton>
          <SponsoredTag />
        </div>
        <DisclosureLine />
      </Section>

      <TabBar />
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 px-5">
      <h2 className="text-[13px] font-semibold uppercase tracking-wide text-ink-3">{title}</h2>
      {children}
    </section>
  );
}
