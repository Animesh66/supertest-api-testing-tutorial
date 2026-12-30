import { expect } from 'vitest'
import { createApp } from '../src/app.ts'
import { openDatabase } from '../src/db.ts'
import { loginAs, newBooking, test } from './helpers.ts'

test('two people book at the same moment', async ({ maya, leo }) => {
  const answers = await Promise.all([
    maya.post('/bookings').send(newBooking({ name: 'Maya' })),
    leo.post('/bookings').send(newBooking({ name: 'Leo' })),
  ])

  expect(answers.map((answer) => answer.status).sort()).toEqual([201, 409])
})

test('Leo comes, while Maya is paying', async () => {
  const barrier = Promise.withResolvers<boolean>()
  const atTheBank = Promise.withResolvers<void>()
  let customers = 0
  const pay = async () => {
    if (++customers > 1) return true
    atTheBank.resolve()
    return barrier.promise
  }

  const app = createApp(openDatabase(':memory:'), { pay })
  const [maya, leo] = [await loginAs(app, 'maya'), await loginAs(app, 'leo')]

  const mayaBooks = maya.post('/bookings').send(newBooking()).then((answer) => answer)
  await atTheBank.promise

  await leo.post('/bookings').send(newBooking({ name: 'Leo' })).expect(409)

  barrier.resolve(true)
  expect((await mayaBooks).status).toBe(201)
})

test('no money, no booking, and the campsite is free again', async () => {
  let money = false
  const app = createApp(openDatabase(':memory:'), { pay: async () => money })
  const maya = await loginAs(app, 'maya')

  await maya.post('/bookings').send(newBooking()).expect(402, { error: 'The payment did not work' })

  money = true
  await maya.post('/bookings').send(newBooking()).expect(201)
})

test('a hundred people want the same campsite', async ({ maya }) => {
  const answers = await Promise.all(Array.from({ length: 100 }, () => maya.post('/bookings').send(newBooking())))

  expect(answers.filter((answer) => answer.status === 201)).toHaveLength(1)
  expect(answers.filter((answer) => answer.status === 409)).toHaveLength(99)
})
