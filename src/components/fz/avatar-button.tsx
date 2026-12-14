import Link from "next/link";
import { UserRound } from "lucide-react";

// 40px avatar chip that opens Profile (§8.3).
export function AvatarButton() {
  return (
    <Link
      href="/profile"
      aria-label="Profile"
      className="grid size-10 place-items-center rounded-full bg-chip text-forest"
    >
      <UserRound className="size-[22px]" strokeWidth={1.75} aria-hidden />
    </Link>
  );
}
