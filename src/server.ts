import { app } from './app.ts'

const port = Number(process.env.PORT ?? 3000)

app.listen(port, (error) => {
  if (error) throw error
  console.log(`Pine Trail Camps is open on http://localhost:${port}`)
})
