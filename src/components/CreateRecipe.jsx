import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createRecipe } from '../api/recipes.js'
import { useAuth } from '../contexts/AuthContext.jsx'

export function CreateRecipe() {
  const [token] = useAuth()
  const [title, setTitle] = useState('')
  const [ingredients, setIngredients] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const queryClient = useQueryClient()

  const createRecipeMutation = useMutation({
    mutationFn: () =>
      createRecipe(token, {
        title,
        ingredients: ingredients
          .split('\n')
          .map((item) => item.trim())
          .filter(Boolean),
        imageUrl,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] })
      setTitle('')
      setIngredients('')
      setImageUrl('')
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    createRecipeMutation.mutate()
  }

  if (!token) return <div>Please log in to share a recipe.</div>

  return (
    <form onSubmit={handleSubmit}>
      <h2>Share a Recipe</h2>
      <div>
        <label htmlFor="recipe-title">Title: </label>
        <input
          type="text"
          id="recipe-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>
      <br />
      <div>
        <label htmlFor="recipe-ingredients">Ingredients (one per line):</label>
        <br />
        <textarea
          id="recipe-ingredients"
          rows={5}
          value={ingredients}
          onChange={(e) => setIngredients(e.target.value)}
        />
      </div>
      <br />
      <div>
        <label htmlFor="recipe-image">Image URL: </label>
        <input
          type="text"
          id="recipe-image"
          size={50}
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />
      </div>
      <br />
      <input
        type="submit"
        value={createRecipeMutation.isPending ? 'Sharing...' : 'Share Recipe'}
        disabled={!title || createRecipeMutation.isPending}
      />
      {createRecipeMutation.isError && <p>Something went wrong.</p>}
      {createRecipeMutation.isSuccess && <p>Recipe shared!</p>}
    </form>
  )
}