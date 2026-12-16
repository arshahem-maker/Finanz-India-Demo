// Network-boundary double for the hosted Supabase project. It answers the browser's auth and data calls, so the
// cloud-mode code paths (anonymous sign-in, session changes) run in a real browser. It proves nothing about the hosted
// service itself: no request reaches Supabase, and no data is written anywhere.
import type { Page } from "@playwright/test";

export const CLOUD_URL = "https://cloud-double.test";

const b64 = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");

export function fakeSession(userId: string) {
  const exp = 1_900_000_000; // 2030: the client never refreshes during a test
  const user = {
    id: userId,
    aud: "authenticated",
    role: "authenticated",
    is_anonymous: true,
    app_metadata: { provider: "anonymous", providers: ["anonymous"] },
    user_metadata: {},
    identities: [],
    created_at: "2026-12-01T00:00:00.000Z",
    updated_at: "2026-12-01T00:00:00.000Z",
  };
  const access = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: userId, aud: "authenticated", role: "authenticated", is_anonymous: true, exp, iat: exp - 3600 })}.double`;
  return {
    access_token: access,
    token_type: "bearer",
    expires_in: 3600,
    expires_at: exp,
    refresh_token: `refresh-${userId}`,
    user,
  };
}

/** Answers the cloud calls. `state.userId` is read on every call, so a test can switch the session mid-way. */
export async function mockCloud(page: Page, state: { userId: string }) {
  await page.route(`${CLOUD_URL}/**`, async (route) => {
    const request = route.request();
    const { pathname } = new URL(request.url());
    if (pathname === "/auth/v1/signup" && request.method() === "POST")
      return route.fulfill({ json: fakeSession(state.userId) });
    if (pathname === "/auth/v1/user")
      return route.fulfill({ json: fakeSession(state.userId).user });
    if (pathname.startsWith("/rest/v1/")) return route.fulfill({ json: [] });
    return route.fulfill({ status: 404, json: { message: "not answered by this test double" } });
  });
}

/**
 * Seeds a stored learner record. A setup shortcut: it does not claim to test first-time onboarding.
 * The state is passed as an argument, because Playwright serializes the init function and it cannot see closure variables.
 */
export function seedRecord(page: Page, state: Record<string, unknown>) {
  return page.addInitScript((seeded: Record<string, unknown>) => {
    if (localStorage.getItem("finanz-india-v1")) return;
    localStorage.setItem(
      "finanz-india-v1",
      JSON.stringify({
        state: {
          answers: { stage: "first_job", goal: "first_sip" },
          isAdult: true,
          onboardedAt: "2026-12-01T09:00:00.000Z",
          mode: "cloud",
          kiwis: 40,
          ...seeded,
        },
        version: 1,
      }),
    );
  }, state);
}
