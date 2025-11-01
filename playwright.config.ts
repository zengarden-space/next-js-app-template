import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright E2E Test Configuration
 *
 * This configuration is optimized for LLM-friendly testing:
 * - Sequential execution (workers: 1) for predictable state
 * - Generous timeouts to reduce flakiness
 * - Auto-capture screenshots/videos on failure
 * - Semantic selectors encouraged via testIdAttribute
 */
export default defineConfig({
  // Test directory
  testDir: './tests/e2e',

  // Test file pattern
  testMatch: '**/*.spec.ts',

  // Maximum time one test can run (30 seconds)
  timeout: 30 * 1000,

  // Expect timeout for assertions (5 seconds)
  expect: {
    timeout: 5000,
  },

  // Run tests sequentially (workers: 1) for deterministic behavior
  // Parallel execution can be enabled later with workers: undefined
  fullyParallel: false,
  workers: 1,

  // Fail the build on CI if tests have .only
  forbidOnly: !!process.env.CI,

  // Retry failed tests once in CI, zero retries locally for faster debugging
  retries: process.env.CI ? 1 : 0,

  // Reporter configuration
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['list'], // Show test progress in console
    ['json', { outputFile: 'test-results/results.json' }],
  ],

  // Shared settings for all projects
  use: {
    // Base URL for navigation
    baseURL: process.env.BASE_URL || 'http://localhost:3000',

    // Collect trace on failure for debugging
    trace: 'on-first-retry',

    // Screenshot on failure
    screenshot: 'only-on-failure',

    // Video on failure
    video: 'retain-on-failure',

    // Semantic test ID attribute (use data-testid in components)
    testIdAttribute: 'data-testid',

    // Reasonable action timeout (10 seconds)
    actionTimeout: 10 * 1000,

    // Navigation timeout (15 seconds)
    navigationTimeout: 15 * 1000,
  },

  // Configure projects for different browsers
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    // Uncomment to test on other browsers (requires installing browsers)
    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },

    // Mobile viewports for responsive testing
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
  ],

  // Run local dev server before starting tests (optional)
  // Uncomment if you want Playwright to auto-start the dev server
  // webServer: {
  //   command: 'npm run dev',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  //   timeout: 120 * 1000,
  // },
});
