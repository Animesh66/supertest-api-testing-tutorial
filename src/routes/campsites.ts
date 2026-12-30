import { Router } from 'express'
import { campsites } from '../data.ts'

export const campsitesRouter = Router()

campsitesRouter.get('/', (req, res) => {
  const { type, maxPrice, sort, page = 1, limit = 10 } = req.query
  let found = [...campsites]

  if (type) found = found.filter((site) => site.type === type)
  if (maxPrice) found = found.filter((site) => site.price <= Number(maxPrice))

  if (sort === 'price') found.sort((a, b) => a.price - b.price)
  if (sort === '-price') found.sort((a, b) => b.price - a.price)

  const start = (Number(page) - 1) * Number(limit)
  const items = found.slice(start, start + Number(limit))

  res.json({ total: found.length, items })
})
