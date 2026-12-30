import express from 'express'
import { errorHandler, unknownPath } from './errors.ts'
import { bookingsRouter } from './routes/bookings.ts'
import { campsitesRouter } from './routes/campsites.ts'
import { parksRouter } from './routes/parks.ts'

export const app = express()

app.use(express.json())

app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/parks', parksRouter)
app.use('/campsites', campsitesRouter)
app.use('/bookings', bookingsRouter)

app.use(unknownPath)
app.use(errorHandler)
