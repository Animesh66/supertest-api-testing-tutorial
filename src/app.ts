import express from 'express'
import { parks } from './data.ts'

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
