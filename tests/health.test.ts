import { test } from './helpers.ts'

test('the API is alive', async ({ api }) => {
  await api.get('/health').expect(200, { status: 'ok' })
})
