const BASE_URL = import.meta.env.VITE_BACKEND_URL ?? ''

export async function getRecipes(queryParams = {}) {
  const res = await fetch(
    `${BASE_URL}/api/v1/recipes?` + new URLSearchParams(queryParams),
  )
  if (!res.ok) throw new Error('Failed to load recipes')
  return await res.json()
}

export async function getRecipe(id) {
  const res = await fetch(`${BASE_URL}/api/v1/recipes/${id}`)
  if (!res.ok) throw new Error('Failed to load recipe')
  return await res.json()
}

export async function createRecipe(token, recipe) {
  const res = await fetch(`${BASE_URL}/api/v1/recipes`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(recipe),
  })
  if (!res.ok) throw new Error('Failed to create recipe')
  return await res.json()
}

export async function updateRecipe(token, id, recipe) {
  const res = await fetch(`${BASE_URL}/api/v1/recipes/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(recipe),
  })
  if (!res.ok) throw new Error('Failed to update recipe')
  return await res.json()
}

export async function deleteRecipe(token, id) {
  const res = await fetch(`${BASE_URL}/api/v1/recipes/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error('Failed to delete recipe')
}

export async function likeRecipe(token, id) {
  const res = await fetch(`${BASE_URL}/api/v1/recipes/${id}/like`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error('Failed to like recipe')
  return await res.json()
}