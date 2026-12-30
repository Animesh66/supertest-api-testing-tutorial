import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    execArgv: ['--disable-warning=ExperimentalWarning'],
    setupFiles: ['tests/setup.ts'],
    env: { WEATHER_TIMEOUT: '100', PASSWORD_COST: '16' },
    silent: 'passed-only',
    coverage: { include: ['src'], thresholds: { lines: 90 } },
  },
})
