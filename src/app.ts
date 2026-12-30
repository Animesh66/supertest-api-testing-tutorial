import cookieParser from 'cookie-parser'
import express from 'express'
import { loginRouter, requireUser } from './auth.ts'
import type { Database } from './db.ts'

import { errorHandler, unknownPath } from './errors.ts'
import { trainingBank } from './payments.ts'
import { bookingsRouter } from './routes/bookings.ts'
import { campsitesRouter } from './routes/campsites.ts'
import { parksRouter } from './routes/parks.ts'
import { photosRouter } from './routes/photos.ts'
import { sessionRouter } from './routes/session.ts'
import { waitlistRouter } from './routes/waitlist.ts'

export function createApp(db: Database, { pay = trainingBank } = {}) {
  const app = express()

  app.use(express.json())
  app.use(cookieParser())

  app.get('/health', (req, res) => {
    res.json({ status: 'ok' })
  })

  app.use('/parks', parksRouter)
  app.use('/campsites', campsitesRouter(db))
  app.use('/', sessionRouter(db))
  app.use('/login', loginRouter(db))
  app.use('/waitlist', requireUser, waitlistRouter(db))
  app.use('/photos', photosRouter(db))
  app.use('/bookings', requireUser, bookingsRouter(db, pay))

  app.use(unknownPath)
  app.use(errorHandler)

  return app
}
