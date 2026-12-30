import { Router } from 'express'
import type { Database } from '../db.ts'
import { waitlistInput } from '../schemas.ts'
import { validBody } from '../validate.ts'

type Place = { id: number; userId: number; campsiteId: number; from: string; to: string; offeredUntil: number | null }

export function waitlistRouter(db: Database) {
  const router = Router()

  function show({ id, campsiteId, from, to, offeredUntil }: Place) {
    if (offeredUntil) {
      return { id, campsiteId, from, to, status: 'offered', offeredUntil: new Date(offeredUntil).toISOString() }
    }
    const before = db
      .prepare(
        `SELECT count(*) AS n FROM waitlist
         WHERE campsiteId = ? AND ? < "to" AND "from" < ? AND offeredUntil IS NULL AND id < ?`,
      )
      .get(campsiteId, from, to, id) as { n: number }
    return { id, campsiteId, from, to, status: 'waiting', position: before.n + 1 }
  }

  router.post('/', validBody(waitlistInput), (req, res) => {
    const { campsiteId, from, to } = req.body
    const userId = res.locals.user.id

    const campsite = db.prepare('SELECT id FROM campsites WHERE id = ?').get(campsiteId)
    if (!campsite) return res.status(404).json({ error: 'Campsite not found' })

    const taken = db
      .prepare('SELECT id FROM bookings WHERE campsiteId = ? AND ? < "to" AND "from" < ?')
      .get(campsiteId, from, to)
    if (!taken) return res.status(409).json({ error: 'This campsite is free, you can book it now' })

    const waiting = db
      .prepare('SELECT id FROM waitlist WHERE userId = ? AND campsiteId = ? AND ? < "to" AND "from" < ?')
      .get(userId, campsiteId, from, to)
    if (waiting) return res.status(409).json({ error: 'You are already waiting' })

    const place = db
      .prepare('INSERT INTO waitlist (userId, campsiteId, "from", "to") VALUES (?, ?, ?, ?) RETURNING *')
      .get(userId, campsiteId, from, to)
    res.status(201).json(show(place as Place))
  })

  router.get('/', (req, res) => {
    const places = db.prepare('SELECT * FROM waitlist WHERE userId = ? ORDER BY id').all(res.locals.user.id)
    res.json((places as Place[]).map(show))
  })

  return router
}
