import express from 'express'
import { parks } from './data.ts'

export const app = express()

app.use(express.json())

app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.get('/parks', (req, res) => {
  res.json(parks)
})
