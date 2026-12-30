import { z } from 'zod'

const URL = process.env.WEATHER_URL ?? 'https://weather.example.com'
const TIMEOUT = Number(process.env.WEATHER_TIMEOUT ?? 1000)

const forecast = z.object({ temperature: z.number(), sky: z.string() })

async function ask(parkId: number, day: string) {
  const response = await fetch(`${URL}/forecast?park=${parkId}&day=${day}`, { signal: AbortSignal.timeout(TIMEOUT) })
  if (!response.ok) throw new Error(`Weather service: ${response.status}`)
  return forecast.parse(await response.json())
}

export async function getForecast(parkId: number, day: string) {
  for (const attempt of [1, 2]) {
    try {
      return await ask(parkId, day)
    } catch (error) {
      console.warn(`No forecast, attempt ${attempt}:`, String(error))
    }
  }
  return null
}
