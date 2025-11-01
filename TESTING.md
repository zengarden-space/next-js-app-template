# Testing Guide

This project includes comprehensive testing infrastructure optimized for LLM-assisted development.

## Test Types

### 1. E2E Tests (Playwright)

End-to-end tests verify the complete user experience through the browser.

**Location:** `tests/e2e/`

**Run tests:**
```bash
# Headless mode (CI)
npm run test:e2e

# With visible browser
npm run test:e2e:headed

# Interactive debug mode
npm run test:e2e:debug

# Interactive UI mode
npm run test:e2e:ui
```

**Configuration:** `playwright.config.ts`

**Features:**
- Sequential execution for predictable results
- Automatic screenshots/videos on failure
- Page Object Model pattern
- Test isolation

### 2. Integration Tests (Vitest)

Integration tests verify API endpoints and backend services with real dependencies.

**Location:** `tests/integration/`

**Run tests:**
```bash
# Run tests (requires services to be running)
npm run test:integration

# Watch mode
npm run test:integration:watch

# Run with automatic service management
npm run test:integration:all

# Manual service control
npm run test:integration:setup    # Start services
npm run test:integration:teardown # Stop services
```

**Configuration:** `vitest.config.integration.ts`

**Test Services:** `docker-compose.test.yml`

**Features:**
- Isolated test database/services
- Automatic cleanup between tests
- Sequential execution
- Fail-fast behavior

## Test Structure

### E2E Test Pattern

```typescript
import { test, expect } from './fixtures';
import { HomePage } from './pages/homepage';

test.describe('Feature Tests', () => {
  test('should do something', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();

    // Act & Assert
    await expect(homePage.pageTitle).toBeVisible();
  });
});
```

### Integration Test Pattern

```typescript
import { describe, it, expect } from 'vitest';
import { generateTestId } from './utils/test-helpers';

describe('API Tests', () => {
  it('should handle requests', async () => {
    // Arrange
    const testData = generateTestId();

    // Act
    const response = await fetch('http://localhost:3000/api/test');

    // Assert
    expect(response.status).toBe(200);
  });
});
```

## CI/CD Integration

Both test types run automatically in CI:

1. **Linting** - Code quality checks
2. **Build** - TypeScript compilation
3. **Integration Tests** - API/backend tests with Docker services
4. **E2E Tests** - Full browser tests

Test results and screenshots are uploaded as artifacts.

## Adding New Tests

### E2E Test Checklist

1. Create page object in `tests/e2e/pages/`
2. Add test spec in `tests/e2e/`
3. Use semantic selectors (data-testid)
4. Include screenshots for documentation
5. Follow AAA pattern (Arrange, Act, Assert)

### Integration Test Checklist

1. Add test services to `docker-compose.test.yml` if needed
2. Create test helpers in `tests/integration/utils/`
3. Add test spec in `tests/integration/`
4. Update `setup.ts` for service initialization
5. Ensure cleanup in `beforeEach`

## LLM-Friendly Features

- **Fail-fast:** Tests stop at first failure for quick feedback
- **Generous timeouts:** 30s per test, 5s for assertions
- **Sequential execution:** Predictable, deterministic behavior
- **Auto-cleanup:** Fresh state for each test
- **Clear patterns:** AAA pattern, Page Object Model
- **Rich artifacts:** Screenshots, videos, traces on failure

## Troubleshooting

### E2E Tests Failing

- Check if dev server is running (`npm run dev`)
- Verify BASE_URL in playwright.config.ts
- Review screenshots in `test-results/`
- Use `npm run test:e2e:debug` for step-through debugging

### Integration Tests Failing

- Ensure Docker is running
- Check service health: `docker compose -f docker-compose.test.yml ps`
- Verify service ports aren't in use
- Review logs: `docker compose -f docker-compose.test.yml logs`

### Both Failing

- Clear node_modules and reinstall: `rm -rf node_modules && npm ci`
- Reset test services: `npm run test:integration:teardown`
- Check Node version: `node --version` (should be >=20.0.0)

## Best Practices

1. **Test Isolation:** Each test should be independent
2. **Descriptive Names:** Use clear, behavior-focused test names
3. **Arrange-Act-Assert:** Structure tests clearly
4. **One Assertion per Concept:** Keep assertions focused
5. **Mock External APIs:** Don't depend on third-party services
6. **Use Fixtures:** Share setup logic through fixtures
7. **Document WHY:** Add comments explaining business logic

## Performance Tips

- Use `test.only()` to run a single test during development
- Run integration tests with watch mode for rapid iteration
- Use Playwright UI mode for visual debugging
- Parallelize tests in CI (adjust workers in configs)
