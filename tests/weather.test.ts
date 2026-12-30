import { http, HttpResponse } from 'msw/http'
import { delay } from 'msw/utils/delay'
import { expect } from 'vitest'
import { book, test } from './helpers.ts'
import { FORECAST, weatherService } from './weather-service.ts'

const PATH = '/campsites/4/weather?day=2027-07-10'

test('blue sky', async ({ api }) => {
  await api.get(PATH).expect(200, {
    campsite: 'Lake View',
    day: '2027-07-10',
    weather: { temperature: 24, sky: 'sunny' },
  })
})

test('we ask for the right park and the right day', async ({ api }) => {
  let question = {}
  weatherService.use(
    http.get(FORECAST, ({ request }) => {
      question = Object.fromEntries(new URL(request.url).searchParams)
      return HttpResponse.json({ temperature: 24, sky: 'sunny' })
    }),
  )

  await api.get(PATH).expect(200)

  expect(question).toEqual({ park: '2', day: '2027-07-10' })
})

test.for([
  { storm: 'status 500', play: () => HttpResponse.json({ message: 'Oh no' }, { status: 500 }) },
  { storm: 'no connection', play: () => HttpResponse.error() },
  { storm: 'a page of HTML', play: () => HttpResponse.html('<h1>We are working on it</h1>') },
  { storm: 'nonsense', play: () => HttpResponse.json({ temperature: 'warm' }) },
  { storm: 'no answer at all', play: async () => void (await delay('infinite')) },
])('no weather, but no accident: $storm', async ({ play }, { api }) => {
  weatherService.use(http.get(FORECAST, play))

  const response = await api.get(PATH).expect(200)

  expect(response.body).toEqual({ campsite: 'Lake View', day: '2027-07-10', weather: null })
})

test('one flash of lightning is no problem', async ({ api }) => {
  weatherService.use(http.get(FORECAST, () => new HttpResponse(null, { status: 503 }), { once: true }))

  const response = await api.get(PATH).expect(200)

  expect(response.body.weather).toEqual({ temperature: 24, sky: 'sunny' })
})

test('we ask two times, and not more', async ({ api }) => {
  let calls = 0
  weatherService.use(
    http.get(FORECAST, () => {
      calls++
      return new HttpResponse(null, { status: 503 })
    }),
  )

  await api.get(PATH).expect(200)

  expect(calls).toBe(2)
})

test('in the middle of the storm, Maya can still book', async ({ maya }) => {
  weatherService.use(http.get(FORECAST, () => HttpResponse.error()))

  await maya.get('/campsites').expect(200)
  await maya.get(PATH).expect(200)
  await book(maya)
})
