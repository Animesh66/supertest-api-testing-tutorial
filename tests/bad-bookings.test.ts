import { expect } from 'vitest'
import { newBooking, test } from './helpers.ts'

test.for([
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
])('$field: $bad', async ({ field, bad }, { maya }) => {
  const response = await maya.post('/bookings').send({ ...newBooking(), ...bad }).expect(400)

  expect(response.body.fields).toHaveProperty(field)
})

test('no body', async ({ maya }) => {
  await maya.post('/bookings').expect(400)
})

test('broken JSON', async ({ maya }) => {
  await maya
    .post('/bookings')
    .set('Content-Type', 'application/json')
    .send('{ "campsiteId": 3, "name": ')
    .expect(400, { error: 'The body is not valid JSON' })
})

test('a visitor cannot choose the price', async ({ maya }) => {
  await maya.post('/bookings').send({ ...newBooking(), total: 1 }).expect(400)
})
