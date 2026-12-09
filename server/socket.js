import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'

let io = null

export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: { origin: '*' },
  })

  // Only logged-in users can connect: check the JWT, same as the REST routes.
  io.use((socket, next) => {
    try {
      const payload = jwt.verify(
        socket.handshake.auth?.token,
        process.env.JWT_SECRET,
        { algorithms: ['HS256'] },
      )
      socket.data.username = payload.username
      next()
    } catch {
      next(new Error('Authentication failed'))
    }
  })

  io.on('connection', (socket) => {
    console.log('socket: connected', socket.data.username)
    socket.on('disconnect', () => {
      console.log('socket: disconnected', socket.data.username)
    })
  })

  return io
}

// Called by the create-recipe route: tells every connected client.
export function broadcastNewRecipe(recipe, authorUsername) {
  if (!io) return // the server is running without sockets (e.g. in tests)
  io.emit('recipe.created', {
    _id: String(recipe._id),
    title: recipe.title,
    author: authorUsername,
  })
}