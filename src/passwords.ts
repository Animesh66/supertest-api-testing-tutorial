import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

// Slow on purpose. Only the tests may use a smaller number
const COST = Number(process.env.PASSWORD_COST ?? 16384)

export function hashPassword(password: string) {
  const salt = randomBytes(16)
  return `${COST}:${salt.toString('hex')}:${scryptSync(password, salt, 32, { N: COST }).toString('hex')}`
}

export function samePassword(password: string, saved: string) {
  const [cost, salt, hash] = saved.split(':')
  const again = scryptSync(password, Buffer.from(salt, 'hex'), 32, { N: Number(cost) })
  return timingSafeEqual(again, Buffer.from(hash, 'hex'))
}
