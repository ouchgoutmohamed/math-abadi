import { expect, type Page } from '@playwright/test';

export async function expectPublicNavigation(page: Page) {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Navigation principale' });

  await expect(nav.getByRole('link', { name: /accueil/i })).toBeVisible();
  await expect(nav.getByRole('link', { name: /ressources/i })).toBeVisible();
  await expect(nav.getByRole('link', { name: /devoirs/i })).toBeVisible();
  await expect(nav.getByRole('link', { name: /examens nationaux/i })).toBeVisible();
  await expect(nav.getByRole('link', { name: /olympiades/i })).toBeVisible();
  await expect(nav.getByRole('link', { name: /préparation au concours/i })).toBeVisible();
}
