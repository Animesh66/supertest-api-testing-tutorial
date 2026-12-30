import { Router } from 'express'
import { campsites, type Booking } from '../data.ts'
import { bookingInput } from '../schemas.ts'
import { badRequest, validBody } from '../validate.ts'

export const bookingsRouter = Router()

const bookings: Booking[] = []
let nextId = 1

const DAY = 24 * 60 * 60 * 1000
const countNights = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / DAY

type Input = Omit<Booking, 'id' | 'total'>
type Check = { status: number; error: string } | { total: number }

function check({ campsiteId, guests, from, to }: Input, ownId?: number): Check {
  const campsite = campsites.find((site) => site.id === campsiteId)
  if (!campsite) return { status: 404, error: 'Campsite not found' }
  if (guests > campsite.maxGuests) {
    return { status: 422, error: `This campsite is for ${campsite.maxGuests} guests` }
  }

  const taken = bookings.some(
    (other) => other.id !== ownId && other.campsiteId === campsiteId && from < other.to && other.from < to,
  )
  if (taken) return { status: 409, error: 'This campsite is already booked' }

  return { total: countNights(from, to) * campsite.price }
}

bookingsRouter.post('/', validBody(bookingInput), (req, res) => {
  const result = check(req.body)
  if ('error' in result) return res.status(result.status).json({ error: result.error })

  const booking = { id: nextId++, ...req.body, total: result.total }

  bookings.push(booking)
  res.status(201).location(`/bookings/${booking.id}`).json(booking)
})

bookingsRouter.get('/:id', (req, res) => {
  const booking = bookings.find((booking) => booking.id === Number(req.params.id))
  if (!booking) return res.status(404).json({ error: 'Booking not found' })
  res.json(booking)
})

bookingsRouter.patch('/:id', (req, res) => {
  const booking = bookings.find((booking) => booking.id === Number(req.params.id))
  if (!booking) return res.status(404).json({ error: 'Booking not found' })

  const { id, total, ...old } = booking
  const input = bookingInput.safeParse({ ...old, ...req.body })
  if (!input.success) return res.status(400).json(badRequest(input.error))

  const result = check(input.data, booking.id)
  if ('error' in result) return res.status(result.status).json({ error: result.error })

  Object.assign(booking, input.data, { total: result.total })
  res.json(booking)
})

bookingsRouter.put('/:id', validBody(bookingInput), (req, res) => {
  const booking = bookings.find((booking) => booking.id === Number(req.params.id))
  if (!booking) return res.status(404).json({ error: 'Booking not found' })

  const result = check(req.body, booking.id)
  if ('error' in result) return res.status(result.status).json({ error: result.error })

  Object.assign(booking, req.body, { total: result.total })
  res.json(booking)
})

bookingsRouter.delete('/:id', (req, res) => {
  const index = bookings.findIndex((booking) => booking.id === Number(req.params.id))
  if (index === -1) return res.status(404).json({ error: 'Booking not found' })

  bookings.splice(index, 1)
  res.status(204).end()
})
