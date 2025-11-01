import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for the Homepage
 *
 * WHY: POM pattern encapsulates page interactions, making tests more maintainable
 * and reducing duplication. When the UI changes, update only this file.
 */
export class HomePage {
  readonly page: Page;
  readonly pageTitle: Locator;

  constructor(page: Page) {
    this.page = page;
    this.pageTitle = page.locator('h1').first();
  }

  /**
   * Navigate to the homepage
   */
  async goto() {
    await this.page.goto('/');
  }

  /**
   * Get the page title text
   */
  async getTitle(): Promise<string> {
    return await this.pageTitle.textContent() || '';
  }
}
