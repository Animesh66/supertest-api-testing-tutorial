import { expect } from 'vitest'
import { type Api, book, test } from './helpers.ts'

const pixel = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
)

const upload = (who: Api, file: Buffer, options = { filename: 'lake.png', contentType: 'image/png' }) =>
  who.post('/photos').field('campsiteId', 4).field('caption', 'Morning at the lake').attach('photo', file, options)

test('a ranger uploads a photo', async ({ rita }) => {
  const response = await upload(rita, pixel).expect(201)

  expect(response.body).toEqual({
    url: '/photos/1',
    caption: 'Morning at the lake',
    size: pixel.length,
  })
})

test('campers and visitors can not upload', async ({ api, maya }) => {
  await upload(api, pixel).expect(401)
  await upload(maya, pixel).expect(403)
})

const MB = 1024 * 1024
const photoOf = (size: number) => Buffer.concat([pixel, Buffer.alloc(size - pixel.length)])

test('one megabyte is okay, one byte more is not', async ({ rita }) => {
  await upload(rita, photoOf(MB)).expect(201)
  await upload(rita, photoOf(MB + 1)).expect(413, { error: 'A photo can have 1 MB' })
})

test('a script with the name of a photo stays outside', async ({ rita }) => {
  const wolf = Buffer.from('<script>alert("I am a wolf")</script>')
  await upload(rita, wolf).expect(415, { error: 'Only PNG and JPEG photos' })
})

test('the download is the same photo', async ({ rita, api }) => {
  const { headers } = await upload(rita, pixel).expect(201)

  const photo = await api.get(headers.location).expect(200).expect('Content-Type', 'image/png')

  expect(pixel.equals(photo.body)).toBe(true)
})

test('a ranger downloads all bookings as CSV', async ({ maya, rita }) => {
  await book(maya, { name: 'Maya, and family' })

  const response = await rita.get('/bookings/export.csv').expect(200).expect('Content-Type', /text\/csv/)

  expect(response.headers['content-disposition']).toBe('attachment; filename=bookings.csv')
  expect(response.text).toBe(
    'id,campsite,name,from,to,total\r\n' + '1,1,"Maya, and family",2027-07-10,2027-07-13,75\r\n',
  )
})
