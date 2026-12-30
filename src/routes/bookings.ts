import { Router } from 'express'
import { campsites, type Booking } from '../data.ts'
import { bookingInput } from '../schemas.ts'
import { validBody } from '../validate.ts'

export const bookingsRouter = Router()

const bookings: Booking[] = []

const DAY = 24 * 60 * 60 * 1000
const countNights = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / DAY

bookingsRouter.post('/', validBody(bookingInput), (req, res) => {
  const { campsiteId, name, guests, from, to } = req.body

  const campsite = campsites.find((site) => site.id === campsiteId)
  if (!campsite) return res.status(404).json({ error: 'Campsite not found' })
  if (guests > campsite.maxGuests) {
    return res.status(422).json({ error: `This campsite is for ${campsite.maxGuests} guests` })
  }

  const taken = bookings.some((other) => other.campsiteId === campsiteId && from < other.to && other.from < to)
  if (taken) return res.status(409).json({ error: 'This campsite is already booked' })

  const total = countNights(from, to) * campsite.price
  const booking = { id: bookings.length + 1, campsiteId, name, guests, from, to, total }

  bookings.push(booking)
  res.status(201).location(`/bookings/${booking.id}`).json(booking)
})
