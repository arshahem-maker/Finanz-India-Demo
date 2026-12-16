// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: () => undefined }) }));

import { useAppStore, type PendingLesson } from "@/lib/store/app-store";
import { WaitingOnDevice } from "./privacy-screen";

const lesson = (
  operationId: string,
  userId: string | null,
  quarantine?: { code: string; at: string },
): PendingLesson => ({
  operationId,
  lessonId: "sip-what-is-investing",
  userId,
  attempts: [],
  ...(quarantine ? { quarantine } : {}),
});

describe("Waiting on this device", () => {
  beforeEach(() => useAppStore.getState().resetAll());
  afterEach(() => cleanup());

  it("says so when nothing is waiting", () => {
    render(<WaitingOnDevice />);
    expect(screen.getByText("Nothing is waiting on this device.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Discard rejected work" })).toBeNull();
  });

  it("shows waiting work, work started before an account existed, and rejected work", () => {
    useAppStore.setState({
      pendingLessons: [
        lesson("op-1", "user-a"),
        lesson("op-2", null),
        lesson("op-3", "user-a", { code: "incomplete_assessment", at: "2026-12-16T10:00:00Z" }),
      ],
    });
    render(<WaitingOnDevice />);
    expect(screen.getByText(/2 actions are waiting to be saved/)).toBeInTheDocument();
    expect(
      screen.getByText(/1 of them was started before this browser had an account/),
    ).toBeInTheDocument();
    expect(screen.getByText(/1 action was rejected by the service/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Discard rejected work" })).toBeInTheDocument();
  });

  it("discards only the rejected work, and leaves waiting work on the device", () => {
    useAppStore.setState({
      pendingLessons: [
        lesson("op-1", "user-a"),
        lesson("op-3", "user-a", { code: "unknown_lesson", at: "2026-12-16T10:00:00Z" }),
      ],
    });
    render(<WaitingOnDevice />);
    fireEvent.click(screen.getByRole("button", { name: "Discard rejected work" }));
    const left = useAppStore.getState().pendingLessons;
    expect(left.map((item) => item.operationId)).toEqual(["op-1"]);
    expect(screen.queryByRole("button", { name: "Discard rejected work" })).toBeNull();
    expect(screen.getByText(/1 action is waiting to be saved/)).toBeInTheDocument();
  });
});
