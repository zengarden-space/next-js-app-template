import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    // Test environment
    environment: 'node',

    // Global test timeout: 30s per test
    testTimeout: 30000,

    // Setup file runs before each test file
    setupFiles: ['./tests/integration/setup.ts'],

    // Coverage configuration
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/**',
        '.next/**',
        'tests/**',
        '**/*.test.ts',
        '**/*.spec.ts',
      ],
    },

    // Clear mocks between tests
    clearMocks: true,

    // Run tests sequentially to avoid conflicts
    pool: 'forks',
    poolOptions: {
      forks: {
        singleFork: true,
      },
    },

    // Test file patterns - only integration tests
    include: ['tests/integration/**/*.test.ts'],

    // Fail fast on first test failure (helpful for LLM debugging)
    bail: 1,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
    },
  },
});
