import { expect } from 'vitest'
import { book, newBooking, test } from './helpers.ts'

test('a new booking can be read', async ({ api }) => {
  const booking = await book(api)
  await api.get(`/bookings/${booking.id}`).expect(200, booking)
})

test('PATCH changes only what you send', async ({ api }) => {
  const booking = await book(api, { guests: 2 })
  await api.patch(`/bookings/${booking.id}`).send({ guests: 3 }).expect(200, { ...booking, guests: 3 })
})

test('a longer stay costs more', async ({ api }) => {
  const booking = await book(api, { campsiteId: 4, from: '2027-06-11', to: '2027-06-14' })
  expect(booking.total).toBe(135)

  const response = await api.patch(`/bookings/${booking.id}`).send({ to: '2027-06-15' }).expect(200)
  expect(response.body.total).toBe(180)
})

test('PUT replaces everything and needs everything', async ({ api }) => {
  const { id } = await book(api)
  await api.put(`/bookings/${id}`).send({ guests: 3 }).expect(400)

  const plan = { campsiteId: 6, name: 'Maya and family', guests: 7, from: '2027-09-10', to: '2027-09-12' }
  await api.put(`/bookings/${id}`).send(plan).expect(200, { id, ...plan, total: 240 })
})

test('a cancelled booking is gone, and the campsite is free', async ({ api }) => {
  const { id } = await book(api)

  await api.delete(`/bookings/${id}`).expect(204)

  await api.get(`/bookings/${id}`).expect(404)
  await book(api, { name: 'Leo' })
})

test('an ID is never used twice', async ({ api }) => {
  const first = await book(api)
  await api.delete(`/bookings/${first.id}`).expect(204)
  const second = await book(api)

  expect(second.id).not.toBe(first.id)
})

test('sending the same PUT twice changes nothing', async ({ api }) => {
  const { id } = await book(api)
  const plan = newBooking({ guests: 4 })

  const first = await api.put(`/bookings/${id}`).send(plan).expect(200)
  await api.put(`/bookings/${id}`).send(plan).expect(200, first.body)
})
