import request from 'supertest'
import { expect } from 'vitest'
import { TRAINING_PASSWORD } from '../src/data.ts'
import { test } from './helpers.ts'

const login = (name: string) => ({ email: `${name}@example.com`, password: TRAINING_PASSWORD })

test('the website remembers me', async ({ browser }) => {
  await browser.post('/session').send(login('maya')).expect(200, { name: 'Maya' })
  await browser.get('/me').expect(200, { id: 1, name: 'Maya', role: 'camper' })
})

test('after the logout, the website forgets me', async ({ browser }) => {
  await browser.post('/session').send(login('maya')).expect(200)
  await browser.delete('/session').expect(204)
  await browser.get('/me').expect(401)
})

test('the cookie is well protected', async ({ api }) => {
  const response = await api.post('/session').send(login('maya')).expect(200)
  const cookie = response.headers['set-cookie'][0]

  expect(cookie).toMatch(/^session=/)
  expect(cookie).toContain('HttpOnly')
  expect(cookie).toContain('SameSite=Lax')
})

test('two people do not get mixed up', async ({ app }) => {
  const maya = request.agent(app)
  const leo = request.agent(app)

  await Promise.all([
    maya.post('/session').send(login('maya')).expect(200),
    leo.post('/session').send(login('leo')).expect(200),
  ])

  await maya.get('/me').expect(200, { id: 1, name: 'Maya', role: 'camper' })
  await leo.get('/me').expect(200, { id: 2, name: 'Leo', role: 'camper' })

  await maya.delete('/session').expect(204)
  await leo.get('/me').expect(200)
})
