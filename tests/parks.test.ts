import type { Express } from 'express'
import request from 'supertest'
import { beforeEach, expect, test } from 'vitest'
import { createApp } from '../src/app.ts'
import { openDatabase } from '../src/db.ts'

let app: Express

beforeEach(() => {
  app = createApp(openDatabase(':memory:'))
})

test('gives all parks', async () => {
  const response = await request(app).get('/parks').expect(200)

  expect(response.body.map((park: { name: string }) => park.name)).toEqual([
    'Eagle Peak',
    'Silver Lake',
    'Red Canyon',
  ])
})

test('gives one park', async () => {
  const response = await request(app).get('/parks/1').expect(200)

  expect(response.body).toEqual({
    id: 1,
    name: 'Eagle Peak',
    state: 'Montana',
    elevation: 2100,
  })
})

test('says it, when a park does not exist', async () => {
  await request(app)
    .get('/parks/99')
    .expect(404)
    .expect({ error: 'Park not found' })
})
