import { expect, type Page } from '@playwright/test';

export async function expectPublicNavigation(page: Page) {
  await page.goto('/');
  const nav = page.getByRole('navigation');

  await expect(nav.getByRole('link', { name: /accueil/i })).toBeVisible();
  await expect(nav.getByRole('link', { name: /ressources/i })).toBeVisible();
  await expect(nav.getByRole('link', { name: /exercices/i })).toBeVisible();
  await expect(nav.getByRole('link', { name: /examens/i })).toBeVisible();
}
