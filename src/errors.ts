import type { ErrorRequestHandler, RequestHandler } from 'express'

export const unknownPath: RequestHandler = (req, res) => {
  res.status(404).json({ error: `There is no ${req.method} ${req.path}` })
}

export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'The body is not valid JSON' })
  }

  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: 'This is too much data' })
  }
  console.error(error)
  res.status(500).json({ error: 'Something went wrong on our side' })
}
