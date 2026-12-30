import request from 'supertest'
import { expect, test } from 'vitest'
import { app } from '../src/app.ts'

test('gives all parks', async () => {
  const response = await request(app).get('/parks').expect(200)

  expect(response.body.map((park: { name: string }) => park.name)).toEqual([
    'Eagle Peak',
    'Silver Lake',
    'Red Canyon',
  ])
})
