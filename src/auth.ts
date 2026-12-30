import type { RequestHandler } from 'express'
import { Router } from 'express'
import jwt from 'jsonwebtoken'
import type { User } from './data.ts'
import type { Database } from './db.ts'
import { samePassword } from './passwords.ts'
import { loginInput } from './schemas.ts'
import { validBody } from './validate.ts'

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  throw new Error('Please set JWT_SECRET, the server does not start without it')
}

export const SECRET = process.env.JWT_SECRET ?? 'only-for-my-own-computer'

export const createToken = (user: Pick<User, 'id' | 'role'>) =>
  jwt.sign({ role: user.role }, SECRET, { subject: String(user.id), expiresIn: '1h' })

export function findUser(db: Database, email: string, password: string) {
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as User | undefined
  return user && samePassword(password, user.password) ? user : undefined
}

export function loginRouter(db: Database) {
  const router = Router()

  router.post('/', validBody(loginInput), (req, res) => {
    const user = findUser(db, req.body.email, req.body.password)
    if (!user) return res.status(401).json({ error: 'Email or password is wrong' })
    res.json({ token: createToken(user) })
  })

  return router
}

export const requireUser: RequestHandler = (req, res, next) => {
  const token = req.get('Authorization')?.replace(/^Bearer /i, '') ?? req.cookies.session ?? ''

  try {
    const { sub, role } = jwt.verify(token, SECRET, { algorithms: ['HS256'] }) as jwt.JwtPayload
    res.locals.user = { id: Number(sub), role }
    next()
  } catch {
    res.status(401).json({ error: 'Please log in' })
  }
}

export const requireRole = (role: string): RequestHandler => (req, res, next) => {
  if (res.locals.user.role !== role) return res.status(403).json({ error: `Only for a ${role}` })
  next()
}
