import type { Booking } from '../src/data.ts'
import request from 'supertest'
import { test as base } from 'vitest'
import { createApp } from '../src/app.ts'
import { openDatabase } from '../src/db.ts'

export type Api = Pick<ReturnType<typeof request>, 'get' | 'post' | 'put' | 'patch' | 'delete'>

type Input = Omit<Booking, 'id' | 'total'>

export const newBooking = (changes: Partial<Input> = {}): Input => ({
  campsiteId: 1,
  name: 'Maya',
  guests: 2,
  from: '2027-07-10',
  to: '2027-07-13',
  ...changes,
})

export async function book(api: Api, changes: Partial<Input> = {}): Promise<Booking> {
  const response = await api.post('/bookings').send(newBooking(changes)).expect(201)
  return response.body
}

export const test = base
  .extend('app', () => createApp(openDatabase(':memory:')))
  .extend('api', ({ app }) => request(app))
