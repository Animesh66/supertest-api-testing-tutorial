import { Router } from 'express'
import { parks } from '../data.ts'

export const parksRouter = Router()

parksRouter.get('/', (req, res) => {
  res.json(parks)
})

parksRouter.get('/:id', (req, res) => {
  const park = parks.find((park) => park.id === Number(req.params.id))
  if (!park) return res.status(404).json({ error: 'Park not found' })
  res.json(park)
})
