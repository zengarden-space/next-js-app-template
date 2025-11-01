import { test, expect } from './fixtures';
import { HomePage } from './pages/homepage';
import { captureStep } from './helpers/screenshot';

/**
 * Smoke Tests
 *
 * WHY: Smoke tests validate that the application boots and core navigation works.
 * These run first in CI/CD to fail fast if fundamental issues exist.
 */

test.describe('Smoke Tests', () => {
  test('should load homepage successfully', async ({ page }) => {
    const homePage = new HomePage(page);

    // Navigate to homepage
    await homePage.goto();

    // Capture screenshot for visual regression
    await captureStep(page, 'smoke', 1, 'homepage-loaded');

    // Verify homepage loads with title
    await expect(page).toHaveTitle(/Next\.js/i);
    await expect(homePage.pageTitle).toBeVisible();
  });

  test('should have correct page structure', async ({ page }) => {
    const homePage = new HomePage(page);

    // Navigate to homepage
    await homePage.goto();

    // Verify basic structure exists
    const title = await homePage.getTitle();
    expect(title.length).toBeGreaterThan(0);

    // Capture screenshot
    await captureStep(page, 'smoke', 2, 'page-structure');
  });
});
