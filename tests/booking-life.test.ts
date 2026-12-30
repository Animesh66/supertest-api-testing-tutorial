import type { Express } from 'express'
import request from 'supertest'
import { beforeEach, expect, test } from 'vitest'
import { createApp } from '../src/app.ts'
import { openDatabase } from '../src/db.ts'

let app: Express

beforeEach(() => {
  app = createApp(openDatabase(':memory:'))
})

test('a new booking can be read', async () => {
  const maya = { campsiteId: 4, name: 'Maya', guests: 2, from: '2027-05-01', to: '2027-05-04' }
  const created = await request(app).post('/bookings').send(maya).expect(201)

  const response = await request(app).get(created.headers.location).expect(200)

  expect(response.body).toEqual(created.body)
})

test('PATCH changes only what you send', async () => {
  const maya = { campsiteId: 4, name: 'Maya', guests: 2, from: '2027-06-01', to: '2027-06-04' }
  const { body: before } = await request(app).post('/bookings').send(maya).expect(201)

  const response = await request(app).patch(`/bookings/${before.id}`).send({ guests: 3 }).expect(200)

  expect(response.body).toEqual({ ...before, guests: 3 })
})

test('a longer stay costs more', async () => {
  const maya = { campsiteId: 4, name: 'Maya', guests: 2, from: '2027-06-11', to: '2027-06-14' }
  const { body: booking } = await request(app).post('/bookings').send(maya).expect(201)
  expect(booking.total).toBe(135)

  const response = await request(app).patch(`/bookings/${booking.id}`).send({ to: '2027-06-15' }).expect(200)

  expect(response.body.total).toBe(180)
})

test('PUT replaces everything and needs everything', async () => {
  const maya = { campsiteId: 4, name: 'Maya', guests: 2, from: '2027-07-01', to: '2027-07-04' }
  const { body: booking } = await request(app).post('/bookings').send(maya).expect(201)

  await request(app).put(`/bookings/${booking.id}`).send({ guests: 3 }).expect(400)

  const plan = { campsiteId: 6, name: 'Maya and family', guests: 7, from: '2027-09-10', to: '2027-09-12' }
  const response = await request(app).put(`/bookings/${booking.id}`).send(plan).expect(200)

  expect(response.body).toEqual({ id: booking.id, ...plan, total: 240 })
})

test('a cancelled booking is gone, and the campsite is free', async () => {
  const maya = { campsiteId: 4, name: 'Maya', guests: 2, from: '2027-08-01', to: '2027-08-04' }
  const { body: booking } = await request(app).post('/bookings').send(maya).expect(201)

  await request(app).delete(`/bookings/${booking.id}`).expect(204)

  await request(app).get(`/bookings/${booking.id}`).expect(404)
  await request(app).post('/bookings').send({ ...maya, name: 'Leo' }).expect(201)
})

test('an ID is never used twice', async () => {
  const day = (n: number) => ({ campsiteId: 5, name: 'Maya', guests: 1, from: `2027-03-0${n}`, to: `2027-03-0${n + 1}` })
  const first = await request(app).post('/bookings').send(day(1)).expect(201)
  const second = await request(app).post('/bookings').send(day(2)).expect(201)
  await request(app).delete(`/bookings/${first.body.id}`).expect(204)

  const third = await request(app).post('/bookings').send(day(3)).expect(201)

  expect(third.body.id).not.toBe(second.body.id)
})

test('sending the same PUT twice changes nothing', async () => {
  const maya = { campsiteId: 8, name: 'Maya', guests: 2, from: '2027-08-01', to: '2027-08-04' }
  const { body: booking } = await request(app).post('/bookings').send(maya).expect(201)
  const plan = { ...maya, guests: 4 }

  const first = await request(app).put(`/bookings/${booking.id}`).send(plan).expect(200)
  const second = await request(app).put(`/bookings/${booking.id}`).send(plan).expect(200)

  expect(second.body).toEqual(first.body)
})
