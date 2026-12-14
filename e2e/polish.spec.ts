import { expect, test } from "@playwright/test";

// Phase 8 pieces that can be checked without a phone: the share image, the PWA manifest, and the sound and haptics
// switches in Profile (MASTER_PROMPT_V2 §11, §12).
test("the results share image is a 1080×1920 PNG and bad input is a 404", async ({ request }) => {
  const ok = await request.get("/api/share/results/welcome-to-finanz?accuracy=66&kiwis=65");
  expect(ok.status()).toBe(200);
  expect(ok.headers()["content-type"]).toContain("image/png");
  const bytes = await ok.body();
  // PNG IHDR: width and height are big-endian at bytes 16–23.
  expect(bytes.readUInt32BE(16)).toBe(1080);
  expect(bytes.readUInt32BE(20)).toBe(1920);

  expect((await request.get("/api/share/results/not-a-lesson")).status()).toBe(404);
  expect((await request.get("/api/share/streak/0")).status()).toBe(404);
});

test("the streak share image renders", async ({ request }) => {
  const res = await request.get("/api/share/streak/7");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("image/png");
});

test("the manifest has a white background and standalone display", async ({ request }) => {
  const res = await request.get("/manifest.webmanifest");
  expect(res.status()).toBe(200);
  const json = (await res.json()) as {
    background_color: string;
    display: string;
    theme_color: string;
  };
  expect(json.background_color).toBe("#ffffff");
  expect(json.display).toBe("standalone");
  expect(json.theme_color).toBe("#17380e");
});

test("sound and haptics switches in Profile turn off and stay off after a reload", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (localStorage.getItem("finanz-india-v1")) return;
    localStorage.setItem(
      "finanz-india-v1",
      JSON.stringify({
        state: {
          answers: { stage: "first_job", goal: "first_sip" },
          isAdult: true,
          onboardedAt: "2026-12-01T09:00:00.000Z",
          kiwis: 0,
          hearts: 5,
          heartsRefillAt: null,
          progress: {},
          mode: "local",
          pending: [],
          leads: {},
        },
        version: 0,
      }),
    );
  });
  await page.goto("/profile");
  const sound = page.getByRole("switch", { name: "Sound effects" });
  await expect(sound).toHaveAttribute("aria-checked", "true");
  await sound.click();
  await expect(sound).toHaveAttribute("aria-checked", "false");
  await page.reload();
  await expect(page.getByRole("switch", { name: "Sound effects" })).toHaveAttribute(
    "aria-checked",
    "false",
  );
  await expect(page.getByRole("switch", { name: "Haptics" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
});

test("the sound effects are served as audio", async ({ request }) => {
  for (const name of ["ding", "bonk", "fanfare"]) {
    const res = await request.get(`/sounds/${name}.wav`);
    expect(res.status(), name).toBe(200);
  }
});
