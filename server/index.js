import { createServer } from 'node:http'
import { app } from './app.js'
import { initDatabase } from './db/init.js'
import { initSocket } from './socket.js'

await initDatabase()

const PORT = process.env.PORT ?? 3000
const server = createServer(app)
initSocket(server)
server.listen(PORT, () => console.log(`Server running on port ${PORT}`))