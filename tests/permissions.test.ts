import { expect } from 'vitest'
import { type Api, book, newBooking, test } from './helpers.ts'

type Send = (who: Api, id: number) => ReturnType<Api['get']>

const read: Send = (who, id) => who.get(`/bookings/${id}`)
const change: Send = (who, id) => who.patch(`/bookings/${id}`).send({ guests: 3 })
const cancel: Send = (who, id) => who.delete(`/bookings/${id}`)
const list: Send = (who) => who.get('/bookings')
const price: Send = (who) => who.patch('/campsites/1').send({ price: 28 })

test.for([
  // action,                  nobody, maya, leo, rita
  { name: 'read', send: read, status: [401, 200, 403, 200] },
  { name: 'change', send: change, status: [401, 200, 403, 200] },
  { name: 'cancel', send: cancel, status: [401, 204, 403, 204] },
  { name: 'list', send: list, status: [401, 200, 200, 200] },
  { name: 'price', send: price, status: [401, 403, 403, 200] },
])('who may $name?', async ({ send, status }, { api, maya, leo, rita }) => {
  const seen: number[] = []

  for (const who of [api, maya, leo, rita]) {
    const { id } = await book(maya, { campsiteId: seen.length + 1 })
    const response = await send(who, id)
    seen.push(response.status)
  }

  expect(seen).toEqual(status)
})

test('a camper sees only the own bookings, a ranger sees all', async ({ maya, leo, rita }) => {
  const first = await book(maya)
  const second = await book(leo, { campsiteId: 2, name: 'Leo' })

  await maya.get('/bookings').expect(200, [first])
  await leo.get('/bookings').expect(200, [second])
  await rita.get('/bookings').expect(200, [first, second])
})

test.for(['post', 'patch'] as const)('nobody can choose the owner with %s', async (method, { leo }) => {
  const own = await book(leo)
  const path = method === 'post' ? '/bookings' : `/bookings/${own.id}`

  await leo[method](path).send({ ...newBooking({ campsiteId: 2 }), userId: 1 }).expect(400)
})
