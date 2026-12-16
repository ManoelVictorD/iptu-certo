import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      include: ['src/lib/**'],
      thresholds: { statements: 86, branches: 82, functions: 91, lines: 89 },
    },
    
    include: ['tests/**/*.test.js'],
    environment: 'node',
  },
});
