export const parks = [
  { id: 1, name: 'Eagle Peak', state: 'Montana', elevation: 2100 },
  { id: 2, name: 'Silver Lake', state: 'Oregon', elevation: 1450 },
  { id: 3, name: 'Red Canyon', state: 'Utah', elevation: 1700 },
]

export const campsites = [
  { id: 1, parkId: 1, name: 'Pine Corner', type: 'tent', price: 25, maxGuests: 4 },
  { id: 2, parkId: 1, name: 'Bear Rock', type: 'tent', price: 30, maxGuests: 6 },
  { id: 3, parkId: 1, name: 'Old Cabin', type: 'cabin', price: 95, maxGuests: 5 },
  { id: 4, parkId: 2, name: 'Lake View', type: 'tent', price: 45, maxGuests: 4 },
  { id: 5, parkId: 2, name: 'Quiet Bay', type: 'rv', price: 55, maxGuests: 6 },
  { id: 6, parkId: 2, name: 'Fisher House', type: 'cabin', price: 120, maxGuests: 8 },
  { id: 7, parkId: 3, name: 'Sunset Point', type: 'tent', price: 18, maxGuests: 2 },
  { id: 8, parkId: 3, name: 'Canyon Stop', type: 'rv', price: 30, maxGuests: 4 },
]

export type Booking = {
  id: number
  campsiteId: number
  name: string
  guests: number
  from: string
  to: string
  total: number
  userId: number
}

export type Campsite = (typeof campsites)[number]

export const users = [
  { id: 1, name: 'Maya', email: 'maya@example.com', role: 'camper' },
  { id: 2, name: 'Leo', email: 'leo@example.com', role: 'camper' },
  { id: 3, name: 'Rita', email: 'rita@example.com', role: 'ranger' },
]

export const TRAINING_PASSWORD = 'pine-trail-2027'

export type User = (typeof users)[number] & { password: string }
