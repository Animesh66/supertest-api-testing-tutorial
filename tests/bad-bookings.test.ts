import type { Express } from 'express'
import request from 'supertest'
import { beforeEach, expect, test } from 'vitest'
import { createApp } from '../src/app.ts'
import { openDatabase } from '../src/db.ts'

let app: Express

beforeEach(() => {
  app = createApp(openDatabase(':memory:'))
})

const good = { campsiteId: 3, name: 'Zoe', guests: 2, from: '2027-07-10', to: '2027-07-13' }

test.each([
  { field: 'name', bad: { name: undefined } },
  { field: 'name', bad: { name: '   ' } },
  { field: 'name', bad: { name: 'Z'.repeat(10_000) } },
  { field: 'guests', bad: { guests: '2' } },
  { field: 'guests', bad: { guests: 0 } },
  { field: 'guests', bad: { guests: -3 } },
  { field: 'guests', bad: { guests: 2.5 } },
  { field: 'from', bad: { from: 'tomorrow' } },
  { field: 'to', bad: { to: '2027-02-30' } },
  { field: 'to', bad: { to: '2027-07-10' } },
])('$field: $bad', async ({ field, bad }) => {
  const response = await request(app).post('/bookings').send({ ...good, ...bad }).expect(400)

  expect(response.body.fields).toHaveProperty(field)
})

test('no body', async () => {
  await request(app).post('/bookings').expect(400)
})

test('broken JSON', async () => {
  await request(app)
    .post('/bookings')
    .set('Content-Type', 'application/json')
    .send('{ "campsiteId": 3, "name": ')
    .expect(400)
    .expect({ error: 'The body is not valid JSON' })
})

test('a visitor cannot choose the price', async () => {
  await request(app).post('/bookings').send({ ...good, total: 1 }).expect(400)
})
