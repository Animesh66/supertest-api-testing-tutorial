import { expect } from 'vitest'
import { book, newBooking, test } from './helpers.ts'

test('a new booking can be read', async ({ maya }) => {
  const booking = await book(maya)
  await maya.get(`/bookings/${booking.id}`).expect(200, booking)
})

test('PATCH changes only what you send', async ({ maya }) => {
  const booking = await book(maya, { guests: 2 })
  await maya.patch(`/bookings/${booking.id}`).send({ guests: 3 }).expect(200, { ...booking, guests: 3 })
})

test('a longer stay costs more', async ({ maya }) => {
  const booking = await book(maya, { campsiteId: 4, from: '2027-06-11', to: '2027-06-14' })
  expect(booking.total).toBe(135)

  const response = await maya.patch(`/bookings/${booking.id}`).send({ to: '2027-06-15' }).expect(200)
  expect(response.body.total).toBe(180)
})

test('PUT replaces everything and needs everything', async ({ maya }) => {
  const { id } = await book(maya)
  await maya.put(`/bookings/${id}`).send({ guests: 3 }).expect(400)

  const plan = { campsiteId: 6, name: 'Maya and family', guests: 7, from: '2027-09-10', to: '2027-09-12' }
  await maya.put(`/bookings/${id}`).send(plan).expect(200, { id, ...plan, total: 240, userId: 1 })
})

test('a cancelled booking is gone, and the campsite is free', async ({ maya }) => {
  const { id } = await book(maya)

  await maya.delete(`/bookings/${id}`).expect(204)

  await maya.get(`/bookings/${id}`).expect(404)
  await book(maya, { name: 'Leo' })
})

test('an ID is never used twice', async ({ maya }) => {
  const first = await book(maya)
  await maya.delete(`/bookings/${first.id}`).expect(204)
  const second = await book(maya)

  expect(second.id).not.toBe(first.id)
})

test('sending the same PUT twice changes nothing', async ({ maya }) => {
  const { id } = await book(maya)
  const plan = newBooking({ guests: 4 })

  const first = await maya.put(`/bookings/${id}`).send(plan).expect(200)
  await maya.put(`/bookings/${id}`).send(plan).expect(200, first.body)
})
