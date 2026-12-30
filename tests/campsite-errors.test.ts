import { test } from './helpers.ts'

test('weather needs a real day and a real campsite', async ({ api }) => {
  await api.get('/campsites/1/weather?day=tomorrow').expect(400)
  await api.get('/campsites/99/weather?day=2027-07-10').expect(404)
})

test('an unknown campsite has no price', async ({ rita }) => {
  await rita.patch('/campsites/99').send({ price: 20 }).expect(404)
})
