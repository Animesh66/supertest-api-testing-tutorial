import { vi } from 'vitest'
import { book, loginAs, test } from './helpers.ts'

test.for([
  { now: '2027-07-07T23:59:00Z', status: 204 },
  { now: '2027-07-08T00:01:00Z', status: 409 },
])('cancel at $now gives $status', async ({ now, status }, { app }) => {
  vi.setSystemTime('2027-07-07T23:30:00Z')
  const leo = await loginAs(app, 'leo')
  const { id } = await book(leo, { from: '2027-07-10', to: '2027-07-13' })

  vi.setSystemTime(now)
  await leo.delete(`/bookings/${id}`).expect(status)
})
