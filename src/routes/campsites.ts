import { Router } from 'express'
import { z } from 'zod'
import { requireRole, requireUser } from '../auth.ts'
import type { Campsite } from '../data.ts'
import type { Database } from '../db.ts'
import { campsiteQuery, priceInput } from '../schemas.ts'
import { badRequest, validBody } from '../validate.ts'
import { getForecast } from '../weather.ts'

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
    const items = found.slice(start, start + limit).map(({ price, ...site }) => ({ ...site, pricePerNight: price }))

    res.json({ total: found.length, items })
  })

  router.patch('/:id', requireUser, requireRole('ranger'), validBody(priceInput), (req, res) => {
    const campsite = db.prepare('UPDATE campsites SET price = ? WHERE id = ? RETURNING *').get(req.body.price, String(req.params.id))
    if (!campsite) return res.status(404).json({ error: 'Campsite not found' })
    res.json(campsite)
  })
  router.get('/:id/weather', async (req, res) => {
    const day = z.iso.date().safeParse(req.query.day)
    if (!day.success) return res.status(400).json(badRequest(day.error))

    const campsite = db.prepare('SELECT * FROM campsites WHERE id = ?').get(req.params.id) as Campsite | undefined
    if (!campsite) return res.status(404).json({ error: 'Campsite not found' })

    res.json({ campsite: campsite.name, day: day.data, weather: await getForecast(campsite.parkId, day.data) })
  })

  return router
}
