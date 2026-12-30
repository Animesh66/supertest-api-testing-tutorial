import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    execArgv: ['--disable-warning=ExperimentalWarning'],
    setupFiles: ['tests/setup.ts'],
    env: { WEATHER_TIMEOUT: '100' },
  },
})
