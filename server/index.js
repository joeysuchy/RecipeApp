import { app } from './app.js'
import { initDatabase } from './db/init.js'

await initDatabase()

const PORT = process.env.PORT ?? 3000
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))