import { expect, type Page } from '@playwright/test';

export async function expectPublicNavigation(page: Page) {
  await page.goto('/');
  await expect(page.getByRole('link', { name: /accueil/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /ressources/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /exercices/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /examens/i })).toBeVisible();
}
