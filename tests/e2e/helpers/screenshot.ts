import { Page } from '@playwright/test';

/**
 * Capture a step screenshot for documentation and debugging
 *
 * @param page - Playwright page object
 * @param testSuite - Test suite name (e.g., 'smoke', 'auth')
 * @param stepNumber - Step number in the test flow
 * @param stepName - Descriptive name for the step
 */
export async function captureStep(
  page: Page,
  testSuite: string,
  stepNumber: number,
  stepName: string
): Promise<void> {
  const screenshotPath = `test-results/screenshots/${testSuite}/${stepNumber}-${stepName}.png`;
  await page.screenshot({ path: screenshotPath, fullPage: true });
}
