import { expect, vi } from 'vitest'
import { book, loginAs, newBooking, test } from './helpers.ts'

const days = { campsiteId: 1, from: '2027-07-10', to: '2027-07-13' }

test('Maya cancels, and Leo gets an offer', async ({ maya, leo }) => {
  const booking = await book(maya, days)

  const place = await leo.post('/waitlist').send(days).expect(201)
  expect(place.body).toEqual({ id: 1, ...days, status: 'waiting', position: 1 })

  await maya.delete(`/bookings/${booking.id}`).expect(204)

  await leo.get('/waitlist').expect(200, [{ id: 1, ...days, status: 'offered', offeredUntil: '2027-06-02T10:00:00.000Z' }])
  await book(leo, days)
  await leo.get('/waitlist').expect(200, [])
})

test('you can only wait for a campsite which is taken', async ({ leo }) => {
  await leo.post('/waitlist').send(days).expect(409, { error: 'This campsite is free, you can book it now' })
})

test('nobody waits two times for the same days', async ({ maya, leo }) => {
  await book(maya, days)
  await leo.post('/waitlist').send(days).expect(201)
  await leo.post('/waitlist').send(days).expect(409, { error: 'You are already waiting' })
})

test.for([
  { why: 'no days', body: { campsiteId: 1 }, status: 400, error: 'Please check your data' },
  { why: 'the end is before the start', body: { ...days, to: '2027-07-01' }, status: 400, error: 'Please check your data' },
  { why: 'unknown campsite', body: { ...days, campsiteId: 99 }, status: 404, error: 'Campsite not found' },
])('bad request: $why', async ({ body, status, error }, { leo }) => {
  const response = await leo.post('/waitlist').send(body).expect(status)
  expect(response.body.error).toBe(error)
})

test('the offer is only for the first person', async ({ maya, leo, rita }) => {
  const booking = await book(maya, days)
  await leo.post('/waitlist').send(days).expect(201)
  const second = await rita.post('/waitlist').send(days).expect(201)
  expect(second.body.position).toBe(2)

  await maya.delete(`/bookings/${booking.id}`).expect(204)

  await rita.post('/bookings').send(newBooking(days)).expect(409, { error: 'This campsite is held for the waiting list' })
  await book(leo, days)
})

test.for([
  { now: '2027-06-02T09:59:00Z', status: 409 },
  { now: '2027-06-02T10:01:00Z', status: 201 },
])('at $now, a stranger gets $status', async ({ now, status }, { app }) => {
  const maya = await loginAs(app, 'maya')
  const leo = await loginAs(app, 'leo')
  const booking = await book(maya, days)
  await leo.post('/waitlist').send(days).expect(201)
  await maya.delete(`/bookings/${booking.id}`).expect(204)

  vi.setSystemTime(now)
  const rita = await loginAs(app, 'rita')

  await rita.post('/bookings').send(newBooking(days)).expect(status)
})

test('everybody sees only the own places', async ({ api, maya, leo, rita }) => {
  await book(maya, days)
  await leo.post('/waitlist').send(days).expect(201)

  await api.get('/waitlist').expect(401)
  await rita.get('/waitlist').expect(200, [])
})

test.todo('after 24 hours, the second person gets the offer (ask the boss!)')
