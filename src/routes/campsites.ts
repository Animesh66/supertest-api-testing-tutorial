import { Router } from 'express'
import type { Campsite } from '../data.ts'
import type { Database } from '../db.ts'
import { campsiteQuery } from '../schemas.ts'
import { badRequest } from '../validate.ts'

export function campsitesRouter(db: Database) {
  const router = Router()

  router.get('/', (req, res) => {
    const query = campsiteQuery.safeParse(req.query)
    if (!query.success) return res.status(400).json(badRequest(query.error))

    const { type, maxPrice, sort, page, limit } = query.data
    let found = db.prepare('SELECT * FROM campsites ORDER BY id').all() as Campsite[]

    if (type) found = found.filter((site) => site.type === type)
    if (maxPrice !== undefined) found = found.filter((site) => site.price <= maxPrice)

    if (sort === 'price') found.sort((a, b) => a.price - b.price)
    if (sort === '-price') found.sort((a, b) => b.price - a.price)

    const start = (page - 1) * limit
    const items = found.slice(start, start + limit)

    res.json({ total: found.length, items })
  })

  return router
}
