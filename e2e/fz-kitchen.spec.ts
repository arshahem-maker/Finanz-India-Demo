import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Component gallery for the v2 rebuild (MASTER_PROMPT_V2 §8). It renders demo data only, so it is public
// and can be checked in the production build. axe must find no serious or critical issues.
test.setTimeout(90_000);

test('the fz component gallery renders and passes axe', async ({ page }) => {
  await page.goto('/dev/kitchen-sink/fz');
  await expect(page.getByRole('heading', { level: 2, name: 'Buttons' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue' }).first()).toBeVisible();

  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  const blocking = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(blocking.map((v) => `${v.id}: ${v.nodes.length} node(s)`)).toEqual([]);
});
