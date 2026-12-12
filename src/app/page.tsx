import { AnonSessionBoot } from "@/components/session/anon-session-boot";

// Phase 1 placeholder. The real home and onboarding screens arrive in Phases 2 and 3.
export default function HomePlaceholder() {
  return (
    <main
      className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center"
      style={{ background: "#17380E", color: "#FFFFFF" }}
    >
      <AnonSessionBoot />
      <p className="text-xs font-semibold tracking-widest uppercase" style={{ color: "#BFF29C" }}>
        Prototype · not an official Finanz release
      </p>
      <h1
        className="text-5xl leading-[0.95] font-black tracking-tight uppercase"
        style={{ color: "#88E649" }}
      >
        Finanz India
      </h1>
      <p className="max-w-sm text-base leading-6" style={{ color: "#EAF9DD" }}>
        Know your money, choose your life. Education only. No investment advice.
      </p>
    </main>
  );
}
