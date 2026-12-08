import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { jwtDecode } from 'jwt-decode'
import { getRecipes } from '../api/recipes.js'
import { CreateRecipe } from '../components/CreateRecipe.jsx'
import { RecipeList } from '../components/RecipeList.jsx'
import { useAuth } from '../contexts/AuthContext.jsx'

const SORT_OPTIONS = {
  newest: { label: 'Newest first', sortBy: 'createdAt', sortOrder: 'descending' },
  least: { label: 'Least liked', sortBy: 'likes', sortOrder: 'ascending' },
  most: { label: 'Most liked', sortBy: 'likes', sortOrder: 'descending' },
}

export function Home() {
  const [token, setToken] = useAuth()
  const [sort, setSort] = useState('newest')
  const { sortBy, sortOrder } = SORT_OPTIONS[sort]

  const recipesQuery = useQuery({
    queryKey: ['recipes', sort],
    queryFn: () => getRecipes({ sortBy, sortOrder }),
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
      <label>
        Sort by:{' '}
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          {Object.entries(SORT_OPTIONS).map(([key, option]) => (
            <option key={key} value={key}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <hr />
      {recipesQuery.isLoading && <p>Loading...</p>}
      {recipesQuery.isError && <p>Could not load recipes.</p>}
      <RecipeList recipes={recipes} />
    </div>
  )
}