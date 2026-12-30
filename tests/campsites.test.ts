import type { Express } from 'express'
import request from 'supertest'
import { beforeEach, describe, expect, test } from 'vitest'
import { createApp } from '../src/app.ts'
import { openDatabase } from '../src/db.ts'

let app: Express

beforeEach(() => {
  app = createApp(openDatabase(':memory:'))
})

describe('filters', () => {
  test.each([
    { query: {}, total: 8 },
    { query: { type: 'tent' }, total: 4 },
    { query: { maxPrice: 30 }, total: 4 },
    { query: { type: 'tent', maxPrice: 30 }, total: 3 },
    { query: { type: 'yurt' }, total: 0 },
    { query: { maxPrice: 18 }, total: 1 },
  ])('$query gives $total campsites', async ({ query, total }) => {
    const response = await request(app).get('/campsites').query(query).expect(200)

    expect(response.body.total).toBe(total)
    expect(response.body.items).toHaveLength(total)
  })

  test('the tent filter gives only tents', async () => {
    const response = await request(app).get('/campsites').query({ type: 'tent' }).expect(200)
    const types = response.body.items.map((site: { type: string }) => site.type)

    expect([...new Set(types)]).toEqual(['tent'])
  })
})

describe('sorting', () => {
  test.each([
    { sort: 'price', order: (a: number, b: number) => a - b },
    { sort: '-price', order: (a: number, b: number) => b - a },
  ])('sort=$sort', async ({ sort, order }) => {
    const response = await request(app).get('/campsites').query({ sort }).expect(200)
    const prices = response.body.items.map((site: { price: number }) => site.price)

    expect(prices).toHaveLength(8)
    expect(prices).toEqual([...prices].sort(order))
  })
})

describe('pages', () => {
  test.each([
    { page: 1, ids: [1, 2, 3] },
    { page: 2, ids: [4, 5, 6] },
    { page: 3, ids: [7, 8] },
    { page: 4, ids: [] },
  ])('page $page has $ids', async ({ page, ids }) => {
    const response = await request(app).get('/campsites').query({ page, limit: 3 }).expect(200)

    expect(response.body.total).toBe(8)
    expect(response.body.items.map((site: { id: number }) => site.id)).toEqual(ids)
  })

  test('all pages together show every campsite once', async () => {
    const seen: number[] = []

    for (const page of [1, 2, 3]) {
      const response = await request(app).get('/campsites').query({ sort: 'price', page, limit: 3 }).expect(200)
      seen.push(...response.body.items.map((site: { id: number }) => site.id))
    }

    expect(seen).toHaveLength(8)
    expect(new Set(seen).size).toBe(8)
  })
})

test.each([
  { page: 0 },
  { limit: -5 },
  { limit: 1_000_000 },
  { maxPrice: 'cheap' },
  { sort: 'banana' },
])('says no to %o', async (query) => {
  const response = await request(app).get('/campsites').query(query).expect(400)

  expect(Object.keys(response.body.fields)).toEqual(Object.keys(query))
})
