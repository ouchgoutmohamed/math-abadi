import { test, expect } from '@playwright/test';
import { expectPublicNavigation } from './helpers';

test.describe('public journeys', () => {
  test('home, resources, exercises and exams pages are reachable', async ({ page }) => {
    await expectPublicNavigation(page);

    await page.getByRole('link', { name: /ressources/i }).click();
    await expect(page).toHaveURL(/\/resources$/);

    await page.getByRole('link', { name: /exercices/i }).click();
    await expect(page).toHaveURL(/\/exercises$/);

    await page.getByRole('link', { name: /examens/i }).click();
    await expect(page).toHaveURL(/\/exams$/);
  });
});
