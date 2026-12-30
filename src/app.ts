import express from 'express'
import type { Database } from './db.ts'
import { errorHandler, unknownPath } from './errors.ts'
import { bookingsRouter } from './routes/bookings.ts'
import { campsitesRouter } from './routes/campsites.ts'
import { parksRouter } from './routes/parks.ts'

export function createApp(db: Database) {
  const app = express()

  app.use(express.json())

  app.get('/health', (req, res) => {
    res.json({ status: 'ok' })
  })

  app.use('/parks', parksRouter)
  app.use('/campsites', campsitesRouter(db))
  app.use('/bookings', bookingsRouter(db))

  app.use(unknownPath)
  app.use(errorHandler)

  return app
}
