import { expect } from 'vitest'
import { book, newBooking, test } from './helpers.ts'

test('books a campsite', async ({ maya }) => {
  const response = await maya.post('/bookings').send(newBooking()).expect(201)

  expect(response.body).toMatchObject(newBooking())
  expect(response.body.id).toEqual(expect.any(Number))
  expect(response.headers.location).toBe(`/bookings/${response.body.id}`)
})

test('calculates the price for all nights', async ({ maya }) => {
  const booking = await book(maya, { campsiteId: 1, from: '2027-08-10', to: '2027-08-13' })
  expect(booking.total).toBe(75)
})

test('says 404 for an unknown campsite', async ({ maya }) => {
  await maya.post('/bookings').send(newBooking({ campsiteId: 999 })).expect(404, { error: 'Campsite not found' })
})

test('does not take more guests than allowed', async ({ maya }) => {
  await maya.post('/bookings').send(newBooking({ guests: 5 })).expect(422, { error: 'This campsite is for 4 guests' })
})

test('takes exactly the maximum of guests', async ({ maya }) => {
  await maya.post('/bookings').send(newBooking({ guests: 4 })).expect(201)
})

test.for([
  { from: '2027-07-08', to: '2027-07-10', status: 201, why: 'leaves on the day Maya arrives' },
  { from: '2027-07-08', to: '2027-07-11', status: 409, why: 'one night too long' },
  { from: '2027-07-11', to: '2027-07-12', status: 409, why: 'inside of the booking' },
  { from: '2027-07-09', to: '2027-07-15', status: 409, why: 'around the booking' },
  { from: '2027-07-13', to: '2027-07-15', status: 201, why: 'arrives on the day Maya leaves' },
])('$from to $to gives $status: $why', async ({ from, to, status }, { maya }) => {
  await book(maya, { from: '2027-07-10', to: '2027-07-13' })
  await maya.post('/bookings').send(newBooking({ name: 'Leo', from, to })).expect(status)
})
