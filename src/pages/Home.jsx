import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { jwtDecode } from 'jwt-decode'
import { getRecipes } from '../api/recipes.js'
import { CreateRecipe } from '../components/CreateRecipe.jsx'
import { RecipeList } from '../components/RecipeList.jsx'
import { useAuth } from '../contexts/AuthContext.jsx'

export function Home() {
  const [token, setToken] = useAuth()
  const recipesQuery = useQuery({
    queryKey: ['recipes'],
    queryFn: () => getRecipes(),
  })
  const recipes = recipesQuery.data ?? []

  return (
    <div style={{ padding: 16 }}>
      <h1>Recipe Share</h1>
      {token ? (
        <div>
          Logged in as <b>{jwtDecode(token).username}</b>{' '}
          <button onClick={() => setToken(null)}>Log out</button>
        </div>
      ) : (
        <nav>
          <Link to="/login">Log in</Link> | <Link to="/signup">Sign up</Link>
        </nav>
      )}
      <hr />
      <CreateRecipe />
      <hr />
      {recipesQuery.isLoading && <p>Loading...</p>}
      {recipesQuery.isError && <p>Could not load recipes.</p>}
      <RecipeList recipes={recipes} />
    </div>
  )
}