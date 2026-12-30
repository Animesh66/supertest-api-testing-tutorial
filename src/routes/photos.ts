import { Router } from 'express'
import multer from 'multer'
import { requireRole, requireUser } from '../auth.ts'
import type { Database } from '../db.ts'

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 1024 * 1024, files: 1 } })

function realType(file: Buffer) {
  if (file.subarray(1, 4).toString() === 'PNG') return 'image/png'
  if (file.subarray(0, 3).toString('hex') === 'ffd8ff') return 'image/jpeg'
}

export function photosRouter(db: Database) {
  const router = Router()

  router.post('/', requireUser, requireRole('ranger'), upload.single('photo'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'There is no photo' })
    const type = realType(req.file.buffer)
    if (!type) return res.status(415).json({ error: 'Only PNG and JPEG photos' })

    const { lastInsertRowid } = db
      .prepare('INSERT INTO photos (campsiteId, caption, type, data) VALUES (?, ?, ?, ?)')
      .run(Number(req.body.campsiteId), String(req.body.caption ?? ''), type, req.file.buffer)

    const url = `/photos/${lastInsertRowid}`
    res.status(201).location(url).json({ url, caption: req.body.caption, size: req.file.size })
  })

  router.get('/:id', (req, res) => {
    const photo = db.prepare('SELECT type, data FROM photos WHERE id = ?').get(req.params.id)
    if (!photo) return res.status(404).json({ error: 'Photo not found' })
    res.type(String(photo.type)).send(Buffer.from(photo.data as Uint8Array))
  })

  return router
}
