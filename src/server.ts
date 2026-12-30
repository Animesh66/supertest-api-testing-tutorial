import { createApp } from './app.ts'
import { openDatabase } from './db.ts'

const app = createApp(openDatabase(process.env.DB_FILE ?? 'camp.db'))

const port = Number(process.env.PORT ?? 3000)

app.listen(port, (error) => {
  if (error) throw error
  console.log(`Pine Trail Camps is open on http://localhost:${port}`)
})
