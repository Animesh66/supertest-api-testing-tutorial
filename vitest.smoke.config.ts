import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['smoke/**/*.test.ts'],
    retry: 2,
    testTimeout: 10_000,
  },
})
