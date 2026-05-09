import { expect, test } from '@playwright/test';

const routes = ['/', '/resources', '/exercises', '/exams', '/admin/login'];

test.describe('performance smoke checks', () => {
  for (const route of routes) {
    test(`${route} loads within budget`, async ({ page }) => {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => undefined);

      const timing = await page.evaluate(() => {
        const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
        const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
        const transferSize = resources.reduce((sum, resource) => sum + (resource.transferSize || 0), 0);

        return {
          domContentLoadedMs: navigation.domContentLoadedEventEnd - navigation.startTime,
          loadMs: navigation.loadEventEnd - navigation.startTime,
          resourceCount: resources.length,
          transferSize,
        };
      });

      expect(timing.domContentLoadedMs).toBeLessThan(3000);
      expect(timing.loadMs).toBeLessThan(5000);
      expect(timing.resourceCount).toBeLessThan(120);
      expect(timing.transferSize).toBeLessThan(2_500_000);
    });
  }
});
