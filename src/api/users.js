const BASE_URL = import.meta.env.VITE_BACKEND_URL ?? ''

export async function signup({ username, password }) {
  const res = await fetch(`${BASE_URL}/api/v1/user/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  if (!res.ok) throw new Error('failed to sign up')
  return await res.json()
}

export async function login({ username, password }) {
  const res = await fetch(`${BASE_URL}/api/v1/user/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  if (!res.ok) throw new Error('failed to log in')
  return await res.json()
}