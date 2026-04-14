import { test, expect } from '@playwright/test';

test.describe('admin journeys', () => {
  test('admin login page and protected dashboard redirection behave correctly', async ({ page }) => {
    await page.goto('/admin/login');
    await expect(page.getByText(/connectez-vous pour gérer votre plateforme/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /se connecter avec google/i })).toBeVisible();

    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login$/);
  });

  test('all critical admin routes are protected for anonymous users', async ({ page }) => {
    const adminRoutes = [
      '/admin/cycles',
      '/admin/levels',
      '/admin/filieres',
      '/admin/chapters',
      '/admin/courses',
      '/admin/resources',
      '/admin/exercises',
      '/admin/exams',
      '/admin/settings',
      '/admin/media',
    ];

    for (const route of adminRoutes) {
      await page.goto(route);
      await expect(page).toHaveURL(/\/admin\/login$/);
    }
  });
});
