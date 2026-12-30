import express from 'express'
import { campsites, parks } from './data.ts'

export const app = express()

app.use(express.json())

app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.get('/parks', (req, res) => {
  res.json(parks)
})

app.get('/parks/:id', (req, res) => {
  const park = parks.find((park) => park.id === Number(req.params.id))
  if (!park) return res.status(404).json({ error: 'Park not found' })
  res.json(park)
})

app.get('/campsites', (req, res) => {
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
