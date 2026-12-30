import { expect } from 'vitest'
import { test } from './helpers.ts'

test('gives all parks', async ({ api }) => {
  const response = await api.get('/parks').expect(200)

  expect(response.body.map((park: { name: string }) => park.name)).toEqual([
    'Eagle Peak',
    'Silver Lake',
    'Red Canyon',
  ])
})

test('gives one park', async ({ api }) => {
  await api.get('/parks/1').expect(200, { id: 1, name: 'Eagle Peak', state: 'Montana', elevation: 2100 })
})

test('says it, when a park does not exist', async ({ api }) => {
  await api.get('/parks/99').expect(404, { error: 'Park not found' })
})
