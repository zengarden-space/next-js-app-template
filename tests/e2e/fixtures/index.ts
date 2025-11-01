import { test as base } from '@playwright/test';

/**
 * Extended Playwright fixtures for custom test setup
 *
 * Add custom fixtures here as your application grows.
 * For example: authenticated user context, test data, etc.
 */
export const test = base.extend({
  // Add custom fixtures here
  // Example:
  // authenticatedPage: async ({ page }, use) => {
  //   await page.goto('/login');
  //   await page.fill('[name="email"]', 'test@example.com');
  //   await page.fill('[name="password"]', 'password');
  //   await page.click('button[type="submit"]');
  //   await use(page);
  // },
});

export { expect } from '@playwright/test';
