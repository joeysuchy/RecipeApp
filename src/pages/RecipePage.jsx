import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { jwtDecode } from 'jwt-decode'
import { getRecipe, deleteRecipe } from '../api/recipes.js'
import { useAuth } from '../contexts/AuthContext.jsx'

export function RecipePage() {
  const { id } = useParams()
  const [token] = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const recipeQuery = useQuery({
    queryKey: ['recipe', id],
    queryFn: () => getRecipe(id),
  })

  const deleteMutation = useMutation({
    mutationFn: () => deleteRecipe(token, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] })
      navigate('/')
    },
  })

  const recipe = recipeQuery.data
  const currentUserId = token ? jwtDecode(token).sub : null
  const isOwner = Boolean(recipe && currentUserId === recipe.author?._id)

  return (
    <div style={{ padding: 16 }}>
      <Link to="/">Back to all recipes</Link>
      <hr />
      {recipeQuery.isLoading && <p>Loading...</p>}
      {recipeQuery.isError && <p>Could not load this recipe.</p>}
      {recipe && (
        <article>
          <h2>{recipe.title}</h2>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-start',
              gap: 24,
            }}
          >
            {recipe.imageUrl && (
              <img
                src={recipe.imageUrl}
                alt={recipe.title}
                style={{ maxWidth: 400, maxHeight: 300 }}
              />
            )}
            {recipe.ingredients?.length > 0 && (
              <div>
                <b>Ingredients</b>
                <ul style={{ marginTop: 4 }}>
                  {recipe.ingredients.map((ingredient, index) => (
                    <li key={index}>{ingredient}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          {recipe.author && (
            <p>
              <em>
                Shared by <strong>{recipe.author.username}</strong>
              </em>
            </p>
          )}
          {isOwner && (
            <button
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete recipe'}
            </button>
          )}
          {deleteMutation.isError && <p>Could not delete the recipe.</p>}
        </article>
      )}
    </div>
  )
}