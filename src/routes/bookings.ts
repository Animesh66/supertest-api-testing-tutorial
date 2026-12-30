import { Router } from 'express'
import { requireRole } from '../auth.ts'
import type { Booking, Campsite } from '../data.ts'
import type { Database } from '../db.ts'
import type { Pay } from '../payments.ts'
import { bookingInput } from '../schemas.ts'
import { badRequest, validBody } from '../validate.ts'

const DAY = 24 * 60 * 60 * 1000
const countNights = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / DAY

type Input = Omit<Booking, 'id' | 'total' | 'userId'>
type Check = { status: number; error: string } | { total: number }

export function bookingsRouter(db: Database, pay: Pay) {
  const router = Router()

  const findBooking = (id: string) =>
    db.prepare('SELECT * FROM bookings WHERE id = ?').get(id) as Booking | undefined

  function check({ campsiteId, guests, from, to }: Input, userId: number, ownId = 0): Check {
    const campsite = db.prepare('SELECT * FROM campsites WHERE id = ?').get(campsiteId) as Campsite | undefined
    if (!campsite) return { status: 404, error: 'Campsite not found' }
    if (guests > campsite.maxGuests) {
      return { status: 422, error: `This campsite is for ${campsite.maxGuests} guests` }
    }

    const taken = db
      .prepare('SELECT id FROM bookings WHERE id <> ? AND campsiteId = ? AND ? < "to" AND "from" < ?')
      .get(ownId, campsiteId, from, to)
    if (taken) return { status: 409, error: 'This campsite is already booked' }

    const held = db
      .prepare(
        `SELECT id FROM waitlist
         WHERE campsiteId = ? AND ? < "to" AND "from" < ? AND offeredUntil > ? AND userId <> ?`,
      )
      .get(campsiteId, from, to, Date.now(), userId)
    if (held) return { status: 409, error: 'This campsite is held for the waiting list' }
    return { total: countNights(from, to) * campsite.price }
  }

  const save = (id: number, input: Input, total: number) =>
    db
      .prepare(
        `UPDATE bookings SET campsiteId = :campsiteId, name = :name, guests = :guests,
         "from" = :from, "to" = :to, total = :total WHERE id = :id RETURNING *`,
      )
      .get({ ...input, total, id })

  function offerToWaitlist({ campsiteId, from, to }: Booking) {
    db.prepare(
      `UPDATE waitlist SET offeredUntil = ? WHERE id = (
         SELECT id FROM waitlist
         WHERE campsiteId = ? AND ? < "to" AND "from" < ? AND offeredUntil IS NULL ORDER BY id LIMIT 1)`,
    ).run(Date.now() + DAY, campsiteId, from, to)
  }

  router.post('/', validBody(bookingInput), async (req, res) => {
    const result = check(req.body, res.locals.user.id)
    if ('error' in result) return res.status(result.status).json({ error: result.error })

    const booking = db
      .prepare(
        `INSERT INTO bookings (campsiteId, name, guests, "from", "to", total, userId)
         VALUES (:campsiteId, :name, :guests, :from, :to, :total, :userId) RETURNING *`,
      )
      .get({ ...req.body, total: result.total, userId: res.locals.user.id }) as Booking

    const paid = await pay(result.total).catch(() => false)
    if (!paid) {
      db.prepare('DELETE FROM bookings WHERE id = ?').run(booking.id)
      return res.status(402).json({ error: 'The payment did not work' })
    }

    db.prepare('DELETE FROM waitlist WHERE userId = ? AND campsiteId = ? AND ? < "to" AND "from" < ?').run(
      booking.userId, booking.campsiteId, booking.from, booking.to,
    )
    res.status(201).location(`/bookings/${booking.id}`).json(booking)
  })

  router.get('/', (req, res) => {
    const { id, role } = res.locals.user
    const own = db.prepare('SELECT * FROM bookings WHERE userId = ? ORDER BY id')
    const all = db.prepare('SELECT * FROM bookings ORDER BY id')

    res.json(role === 'ranger' ? all.all() : own.all(id))
  })

  router.get('/export.csv', requireRole('ranger'), (req, res) => {
    const rows = db.prepare('SELECT * FROM bookings ORDER BY id').all() as Booking[]
    const quote = (value: string | number) => (/[",\r\n]/.test(String(value)) ? `"${String(value).replaceAll('"', '""')}"` : value)
    const lines = rows.map((row) => [row.id, row.campsiteId, row.name, row.from, row.to, row.total].map(quote).join(','))

    res.attachment('bookings.csv').send(['id,campsite,name,from,to,total', ...lines, ''].join('\r\n'))
  })

  router.param('id', (req, res, next, id) => {
    const booking = findBooking(id)
    if (!booking) return res.status(404).json({ error: 'Booking not found' })

    const { user } = res.locals
    if (booking.userId !== user.id && user.role !== 'ranger') {
      return res.status(403).json({ error: 'This is not your booking' })
    }

    res.locals.booking = booking
    next()
  })

  router.get('/:id', (req, res) => {
    res.json(res.locals.booking)
  })

  router.patch('/:id', (req, res) => {
    const { id, total, userId, ...old } = res.locals.booking as Booking
    const input = bookingInput.safeParse({ ...old, ...req.body })
    if (!input.success) return res.status(400).json(badRequest(input.error))

    const result = check(input.data, userId, id)
    if ('error' in result) return res.status(result.status).json({ error: result.error })

    res.json(save(id, input.data, result.total))
  })

  router.put('/:id', validBody(bookingInput), (req, res) => {
    const { id, userId } = res.locals.booking as Booking
    const result = check(req.body, userId, id)
    if ('error' in result) return res.status(result.status).json({ error: result.error })

    res.json(save(id, req.body, result.total))
  })

  router.delete('/:id', (req, res) => {
    const { from } = res.locals.booking as Booking
    const tooLate = Date.parse(from) - Date.now() < 2 * DAY
    if (tooLate && res.locals.user.role !== 'ranger') {
      return res.status(409).json({ error: 'You can cancel until 48 hours before you arrive' })
    }
    db.prepare('DELETE FROM bookings WHERE id = ?').run(req.params.id)
    offerToWaitlist(res.locals.booking)
    res.status(204).end()
  })

  return router
}
