import { test, expect } from '@playwright/test';
import { expectPublicNavigation } from './helpers';

test.describe('public journeys', () => {
  test('home, resources, devoirs and exams pages are reachable', async ({ page }) => {
    await expectPublicNavigation(page);

    const nav = page.getByRole('navigation', { name: 'Navigation principale' });

    await nav.getByRole('link', { name: /ressources/i }).click();
    await expect(page).toHaveURL(/\/resources$/);

    await nav.getByRole('link', { name: /devoirs/i }).click();
    await expect(page).toHaveURL(/\/exercises$/);
    await expect(page.getByRole('heading', { name: /devoirs corrigés/i })).toBeVisible();

    await nav.getByRole('link', { name: /examens nationaux/i }).click();
    await expect(page).toHaveURL(/\/exams$/);
    await expect(page.getByRole('heading', { name: /examens nationaux/i })).toBeVisible();
  });

  test('public content pages keep navigation accessible', async ({ page }) => {
    await page.goto('/resources');
    await expect(page.getByRole('heading', { name: /bibliothèque de ressources/i })).toBeVisible();

    await page.goto('/exercises');
    await expect(page.getByRole('button', { name: /réinitialiser/i })).toBeVisible();

    await page.goto('/exams');
    await expect(page.getByPlaceholder(/rechercher un examen/i)).toBeVisible();

    await page.goto('/');
    await expectPublicNavigation(page);
  });
});
