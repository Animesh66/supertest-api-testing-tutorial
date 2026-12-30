import request from 'supertest'
import { expect, test } from 'vitest'
import { keepsContract } from '../tests/contract.ts'

const server = request(process.env.API_URL ?? 'http://localhost:3000')

test('the server is alive', async () => {
  await server.get('/health').expect(200, { status: 'ok' })
})

test('there are campsites, and they keep the contract', async () => {
  const response = await server.get('/campsites').expect(200)

  keepsContract(response, '/campsites')
  expect(response.body.total).toBeGreaterThan(0)
})

test('the door is closed without a login', async () => {
  await server.get('/bookings').expect(401)
})

test('the test user can log in and look around', async () => {
  const login = { email: process.env.SMOKE_EMAIL, password: process.env.SMOKE_PASSWORD }
  const { body } = await server.post('/login').send(login).expect(200)

  await server.get('/bookings').auth(body.token, { type: 'bearer' }).expect(200)
})
