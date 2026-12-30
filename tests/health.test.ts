import type { Express } from 'express'
import request from 'supertest'
import { beforeEach, expect, test } from 'vitest'
import { createApp } from '../src/app.ts'
import { openDatabase } from '../src/db.ts'

let app: Express

beforeEach(() => {
  app = createApp(openDatabase(':memory:'))
})

test('the API is alive', async () => {
  const response = await request(app).get('/health')

  expect(response.status).toBe(200)
  expect(response.body).toEqual({ status: 'ok' })
})
