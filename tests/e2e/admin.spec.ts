import { test, expect } from '@playwright/test';

test.describe('admin journeys', () => {
  test('admin login page and protected dashboard redirection behave correctly', async ({ page }) => {
    await page.goto('/admin/login');
    await expect(page.getByText(/connectez-vous pour gérer votre plateforme/i)).toBeVisible();

    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login$/);
  });
});
