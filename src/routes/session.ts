import { Router, type CookieOptions } from 'express'
import { createToken, findUser, requireUser } from '../auth.ts'
import type { Database } from '../db.ts'
import { loginInput } from '../schemas.ts'
import { validBody } from '../validate.ts'

const options: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
}

export function sessionRouter(db: Database) {
  const router = Router()

  router.post('/session', validBody(loginInput), (req, res) => {
    const user = findUser(db, req.body.email, req.body.password)
    if (!user) return res.status(401).json({ error: 'Email or password is wrong' })
    res.cookie('session', createToken(user), { ...options, maxAge: 60 * 60 * 1000 })
    res.json({ name: user.name })
  })

  router.delete('/session', (req, res) => {
    res.clearCookie('session', options).status(204).end()
  })

  router.get('/me', requireUser, (req, res) => {
    res.json(db.prepare('SELECT id, name, role FROM users WHERE id = ?').get(res.locals.user.id))
  })

  return router
}
