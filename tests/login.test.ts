import jwt from 'jsonwebtoken'
import { afterEach, expect, vi } from 'vitest'
import { createToken, SECRET } from '../src/auth.ts'
import { TRAINING_PASSWORD } from '../src/data.ts'
import { test } from './helpers.ts'

const maya = { email: 'maya@example.com', password: TRAINING_PASSWORD }

test('a login gives a token', async ({ api }) => {
  const response = await api.post('/login').send(maya).expect(200)

  expect(response.body).toEqual({ token: expect.stringMatching(/^[\w-]+\.[\w-]+\.[\w-]+$/) })
})

test.for([
  { why: 'wrong password', login: { ...maya, password: 'pine-trail-2026' } },
  { why: 'unknown email', login: { ...maya, email: 'nobody@example.com' } },
])('no token: $why', async ({ login }, { api }) => {
  await api.post('/login').send(login).expect(401, { error: 'Email or password is wrong' })
})

const maya1 = { id: 1, role: 'camper' }
const changed = () => {
  const [head, , signature] = createToken(maya1).split('.')
  const payload = Buffer.from(JSON.stringify({ sub: '3', role: 'ranger' })).toString('base64url')
  return `${head}.${payload}.${signature}`
}

test.for([
  { why: 'nothing', token: () => '' },
  { why: 'rubbish', token: () => 'let-me-in' },
  { why: 'changed by hand', token: changed },
  { why: 'signed with another secret', token: () => jwt.sign({ role: 'ranger' }, 'my-own-secret', { subject: '3' }) },
  { why: 'not signed at all', token: () => jwt.sign({ role: 'ranger' }, '', { subject: '3', algorithm: 'none' }) },
])('a false token stays outside: $why', async ({ token }, { api }) => {
  await api.get('/bookings/1').auth(token(), { type: 'bearer' }).expect(401, { error: 'Please log in' })
})

test('an old token is not good anymore', async ({ api }) => {
  const old = jwt.sign({ role: 'camper' }, SECRET, { subject: '1', expiresIn: '-1s' })
  await api.get('/bookings/1').auth(old, { type: 'bearer' }).expect(401)
})

test('a login is good for one hour', async ({ api }) => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-06-01T10:00:00Z') })
  const { body } = await api.post('/login').send(maya).expect(200)
  const read = () => api.get('/bookings/1').auth(body.token, { type: 'bearer' })

  vi.setSystemTime(new Date('2027-06-01T10:59:00Z'))
  await read().expect(404)

  vi.setSystemTime(new Date('2027-06-01T11:01:00Z'))
  await read().expect(401)
})

afterEach(() => {
  vi.useRealTimers()
})
