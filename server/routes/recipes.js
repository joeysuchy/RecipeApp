import {
  listAllRecipes,
  listRecipesByAuthor,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  likeRecipe,
} from '../services/recipes.js'
import { requireAuth } from '../middleware/jwt.js'
import { broadcastNewRecipe } from '../socket.js'

export function recipesRoutes(app) {
  app.get('/api/v1/recipes', async (req, res) => {
    const { sortBy, sortOrder, author } = req.query
    const options = { sortBy, sortOrder }
    try {
      if (author) return res.json(await listRecipesByAuthor(author, options))
      return res.json(await listAllRecipes(options))
    } catch (err) {
      console.error('error listing recipes', err)
      return res.status(500).end()
    }
  })

  app.get('/api/v1/recipes/:id', async (req, res) => {
    try {
      const recipe = await getRecipeById(req.params.id)
      if (recipe === null) return res.status(404).end()
      return res.json(recipe)
    } catch (err) {
      return res.status(400).json({ error: err.message })
    }
  })

  app.post('/api/v1/recipes', requireAuth, async (req, res) => {
    try {
      const recipe = await createRecipe(req.auth.sub, req.body)
      broadcastNewRecipe(recipe, req.auth.username)
      return res.status(201).json(recipe)
    } catch (err) {
      return res.status(400).json({ error: err.message })
    }
  })

  app.post('/api/v1/recipes/:id/like', requireAuth, async (req, res) => {
    try {
      const recipe = await likeRecipe(req.auth.sub, req.params.id)
      if (recipe === null) return res.status(404).end()
      return res.json(recipe)
    } catch (err) {
      return res.status(400).json({ error: err.message })
    }
  })

  app.patch('/api/v1/recipes/:id', requireAuth, async (req, res) => {
    try {
      const recipe = await updateRecipe(req.auth.sub, req.params.id, req.body)
      if (recipe === null) return res.status(404).end()
      return res.json(recipe)
    } catch (err) {
      return res.status(400).json({ error: err.message })
    }
  })

  app.delete('/api/v1/recipes/:id', requireAuth, async (req, res) => {
    try {
      const { deletedCount } = await deleteRecipe(req.auth.sub, req.params.id)
      return res.status(deletedCount === 0 ? 404 : 204).end()
    } catch (err) {
      return res.status(400).json({ error: err.message })
    }
  })
}