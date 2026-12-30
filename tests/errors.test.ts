import request from 'supertest'
import { expect, test, vi } from 'vitest'
import { createApp } from '../src/app.ts'
import { openDatabase } from '../src/db.ts'

test('an accident gives a clean 500', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const db = openDatabase(':memory:')
  db.close()

  await request(createApp(db))
    .get('/campsites')
    .expect(500)
    .expect({ error: 'Something went wrong on our side' })

  expect(log).toHaveBeenCalledOnce()
  log.mockRestore()
})
