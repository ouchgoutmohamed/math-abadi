import { test, expect } from '@playwright/test';

test.describe('critical regression checks', () => {
  test('public pages do not redirect to admin and admin routes stay protected', async ({ page }) => {
    await page.goto('/resources');
    await expect(page).toHaveURL(/\/resources$/);

    await page.goto('/admin/courses');
    await expect(page).toHaveURL(/\/admin\/login$/);
  });
});
