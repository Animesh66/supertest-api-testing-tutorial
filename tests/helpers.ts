import type { Booking } from '../src/data.ts'
import type { Express } from 'express'
import request from 'supertest'
import { test as base } from 'vitest'
import { createApp } from '../src/app.ts'
import { TRAINING_PASSWORD } from '../src/data.ts'
import { openDatabase } from '../src/db.ts'

export type Api = Pick<ReturnType<typeof request>, 'get' | 'post' | 'put' | 'patch' | 'delete'>

type Input = Omit<Booking, 'id' | 'total' | 'userId'>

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

export async function loginAs(app: Express, name: string): Promise<Api> {
  const login = { email: `${name}@example.com`, password: TRAINING_PASSWORD }
  const { body } = await request(app).post('/login').send(login).expect(200)
  return request.agent(app).auth(body.token, { type: 'bearer' })
}
export const test = base
  .extend('app', () => createApp(openDatabase(':memory:')))
  .extend('api', ({ app }) => request(app))

  .extend('maya', ({ app }) => loginAs(app, 'maya'))
  .extend('leo', ({ app }) => loginAs(app, 'leo'))

  .extend('browser', ({ app }) => request.agent(app))

  .extend('rita', ({ app }) => loginAs(app, 'rita'))
