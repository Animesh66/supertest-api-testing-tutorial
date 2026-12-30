import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'
import { passthrough } from 'msw/utils/passthrough'
import { afterAll, afterEach, beforeAll } from 'vitest'

export const FORECAST = 'https://weather.example.com/forecast'

export const weatherService = setupServer(
  http.get(FORECAST, () => HttpResponse.json({ temperature: 24, sky: 'sunny' })),
  http.all('http://127.0.0.1:*/*', () => passthrough()),
)

beforeAll(() => weatherService.listen({ onUnhandledFrame: 'error' }))
afterEach(() => weatherService.resetHandlers())
afterAll(() => weatherService.close())
