// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const signOut = vi.hoisted(() => ({ reject: false }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: () => undefined }) }));
vi.mock("@/lib/supabase/anonymous", () => ({
  resetAnonymousSession: async () => {
    if (signOut.reject) throw new Error("sign-out failed");
  },
  ensureAnonymousSession: async () => null,
}));

import { useAppStore } from "@/lib/store/app-store";
import { PrivacyScreen } from "./privacy-screen";

describe("erase when the server has erased but this browser cannot sign out", () => {
  beforeEach(() => {
    // CI and local runs set forced local mode, which skips sign-out. This test is about the cloud branch.
    vi.stubEnv("NEXT_PUBLIC_FORCE_LOCAL_MODE", "false");
    useAppStore.getState().resetAll();
    useAppStore.setState({ kiwis: 40, mode: "cloud" });
    signOut.reject = true;
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 204 })),
    );
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    signOut.reject = false;
  });

  it("says the data is erased, that this browser is still signed in, and clears the device copy", async () => {
    render(<PrivacyScreen />);
    fireEvent.change(screen.getByLabelText("Type DELETE to confirm"), {
      target: { value: "DELETE" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Erase my data" }));

    await waitFor(
      () =>
        expect(
          screen.getByText(/Your data is erased\. We could not sign this browser out/),
        ).toBeInTheDocument(),
      { timeout: 5000 },
    );
    expect(useAppStore.getState().kiwis).toBe(0);
    expect(screen.queryByText(/We could not erase your data/)).toBeNull();
  });
});
