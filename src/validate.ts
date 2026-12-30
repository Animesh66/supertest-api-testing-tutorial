import type { RequestHandler } from 'express'
import { z } from 'zod'

export const badRequest = (error: z.ZodError) => ({
  error: 'Please check your data',
  fields: Object.fromEntries(error.issues.map((issue) => [issue.path.join('.'), issue.message])),
})

export const validBody = (schema: z.ZodType): RequestHandler => (req, res, next) => {
  const result = schema.safeParse(req.body)

  if (!result.success) return res.status(400).json(badRequest(result.error))

  req.body = result.data
  next()
}
