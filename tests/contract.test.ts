import { book, newBooking, test } from './helpers.ts'
import { keepsContract } from './contract.ts'

test('GET /campsites', async ({ api }) => {
  keepsContract(await api.get('/campsites').expect(200), '/campsites')
  keepsContract(await api.get('/campsites?page=0').expect(400), '/campsites')
})

test('POST /bookings', async ({ maya }) => {
  keepsContract(await maya.post('/bookings').send(newBooking()).expect(201), '/bookings')
})

test('POST /bookings, all the problems', async ({ api, maya }) => {
  await book(maya)
  const send = (booking: object) => maya.post('/bookings').send(booking)

  keepsContract(await send({}).expect(400), '/bookings')
  keepsContract(await api.post('/bookings').send(newBooking()).expect(401), '/bookings')
  keepsContract(await send(newBooking({ campsiteId: 999 })).expect(404), '/bookings')
  keepsContract(await send(newBooking()).expect(409), '/bookings')
  keepsContract(await send(newBooking({ guests: 5 })).expect(422), '/bookings')
})

test('POST /waitlist', async ({ maya, leo }) => {
  const { campsiteId, from, to } = await book(maya)

  keepsContract(await leo.post('/waitlist').send({ campsiteId, from, to }).expect(201), '/waitlist')
  keepsContract(await leo.post('/waitlist').send({ campsiteId, from, to }).expect(409), '/waitlist')
})
