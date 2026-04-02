import { test, expect } from '@playwright/test';

test('dashboard loads and supports gym switching', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Real-time multi-gym intelligence')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  await page.getByRole('button', { name: 'analytics' }).click();
  await expect(page.locator('.analytics-panel h3')).toBeVisible();
  await page.getByRole('button', { name: 'dashboard' }).click();
  await expect(page.getByText('Gym selector', { exact: true })).toBeVisible();
});

test('simulator controls are visible', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'simulator' }).click();
  await expect(page.getByRole('heading', { name: 'Simulator Control' })).toBeVisible();
  await expect(page.getByText('Speed', { exact: true })).toBeVisible();
});

test('selecting a gym updates analytics content', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'dashboard' }).click();
  await expect(page.locator('.gym-select')).toHaveCount(10);
  await page.locator('.gym-select').filter({ hasText: 'WTF Gyms — Connaught Place' }).click();
  await page.getByRole('button', { name: 'analytics' }).click();
  await expect(page.getByText('WTF Gyms — Connaught Place analytics')).toBeVisible();
});
