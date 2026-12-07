import express from 'express'
import cors from 'cors'
import { recipesRoutes } from './routes/recipes.js'
import { userRoutes } from './routes/users.js'

const app = express()
app.use(cors())
app.use(express.json())
recipesRoutes(app)
userRoutes(app)

app.get('/', (req, res) => {
  res.send('Hello from Express!')
})

export { app }