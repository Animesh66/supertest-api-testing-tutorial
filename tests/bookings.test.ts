import type { Express } from 'express'
import request from 'supertest'
import { beforeEach, expect, test } from 'vitest'
import { createApp } from '../src/app.ts'
import { openDatabase } from '../src/db.ts'

let app: Express

beforeEach(() => {
  app = createApp(openDatabase(':memory:'))
})

test('books a campsite', async () => {
  const response = await request(app)
    .post('/bookings')
    .send({ campsiteId: 1, name: 'Maya', guests: 2, from: '2027-07-10', to: '2027-07-13' })
    .expect(201)

  expect(response.body).toMatchObject({ campsiteId: 1, name: 'Maya', guests: 2 })
  expect(response.body.id).toEqual(expect.any(Number))
  expect(response.headers.location).toBe(`/bookings/${response.body.id}`)
})

test('calculates the price for all nights', async () => {
  const response = await request(app)
    .post('/bookings')
    .send({ campsiteId: 1, name: 'Maya', guests: 2, from: '2027-08-10', to: '2027-08-13' })
    .expect(201)

  expect(response.body.total).toBe(75)
})

test('says 404 for an unknown campsite', async () => {
  await request(app)
    .post('/bookings')
    .send({ campsiteId: 999, name: 'Maya', guests: 2, from: '2027-07-10', to: '2027-07-13' })
    .expect(404)
    .expect({ error: 'Campsite not found' })
})

test('does not take more guests than allowed', async () => {
  await request(app)
    .post('/bookings')
    .send({ campsiteId: 1, name: 'Leo', guests: 5, from: '2027-09-01', to: '2027-09-02' })
    .expect(422)
    .expect({ error: 'This campsite is for 4 guests' })
})

test('takes exactly the maximum of guests', async () => {
  await request(app)
    .post('/bookings')
    .send({ campsiteId: 1, name: 'Leo', guests: 4, from: '2027-09-01', to: '2027-09-02' })
    .expect(201)
})

test.each([
  { from: '2027-10-08', to: '2027-10-10', status: 201, why: 'leaves on the day Maya arrives' },
  { from: '2027-10-08', to: '2027-10-11', status: 409, why: 'one night too long' },
  { from: '2027-10-11', to: '2027-10-12', status: 409, why: 'inside of the booking' },
  { from: '2027-10-09', to: '2027-10-15', status: 409, why: 'around the booking' },
  { from: '2027-10-13', to: '2027-10-15', status: 201, why: 'arrives on the day Maya leaves' },
])('$from to $to gives $status: $why', async ({ from, to, status }) => {
  const maya = { campsiteId: 2, name: 'Maya', guests: 2, from: '2027-10-10', to: '2027-10-13' }
  await request(app).post('/bookings').send(maya)

  const leo = { campsiteId: 2, name: 'Leo', guests: 2, from, to }
  await request(app).post('/bookings').send(leo).expect(status)
})
