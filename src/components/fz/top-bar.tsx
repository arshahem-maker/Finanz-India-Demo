import { AvatarButton } from "./avatar-button";
import { StatPill } from "./stat-pill";

// Top row (§8.4): hearts, kiwis and the avatar, right-aligned. Optional left title.
export function TopBar({ hearts, kiwis, title }: { hearts: number; kiwis: number; title?: string }) {
  return (
    <header className="flex items-center justify-between gap-2.5 px-5 pt-3">
      {title ? <h1 className="text-[28px] font-bold leading-[34px] tracking-[-0.01em] text-ink">{title}</h1> : <span />}
      <div className="flex items-center gap-2.5">
        <StatPill icon="green-heart" value={hearts} label="hearts" />
        <StatPill icon="kiwi" value={kiwis} label="kiwis" />
        <AvatarButton />
      </div>
    </header>
  );
}
