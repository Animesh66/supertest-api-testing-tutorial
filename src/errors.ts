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
  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'A photo can have 1 MB' })
  }
  if (error.name === 'MulterError') return res.status(400).json({ error: 'Please check your upload' })
  console.error(error)
  res.status(500).json({ error: 'Something went wrong on our side' })
}
