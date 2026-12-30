import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    execArgv: ['--disable-warning=ExperimentalWarning'],
    env: { WEATHER_TIMEOUT: '100' },
  },
})
