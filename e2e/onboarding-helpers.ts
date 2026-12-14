import { expect, type Page } from '@playwright/test';

/**
 * Walks the eight-step onboarding (MASTER_PROMPT_V2 §9.2) from the splash to the plan.
 * Starts at "/" (the splash), so callers choose whether to land on the plan or the learning home.
 */
export async function walkOnboarding(page: Page, goal = 'Investing (my first SIP)') {
  await page.goto('/');
  await page.getByRole('link', { name: 'Get started' }).click();
  await page.waitForURL(/\/start$/);

  await page.getByRole('button', { name: goal, exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();

  await page.getByRole('button', { name: 'First job', exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();

  await page.getByRole('button', { name: "I'm starting from zero", exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();

  await page.getByRole('button', { name: 'Continue', exact: true }).click();

  await page.getByRole('button', { name: "I'm 18 or older", exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();

  await expect(page.getByRole('heading', { name: 'From zero to your first investment' })).toBeVisible();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();

  await expect(page.getByRole('heading', { name: 'Build a habit!' })).toBeVisible();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();

  await expect(page.getByRole('heading', { name: 'A path made for you' })).toBeVisible();
}
