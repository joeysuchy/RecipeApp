import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { io } from 'socket.io-client'
import { useAuth } from '../contexts/AuthContext.jsx'

export function RecipeNotifications() {
  const [token] = useAuth()
  const queryClient = useQueryClient()
  const [notifications, setNotifications] = useState([])

  function dismiss(id) {
    setNotifications((previous) => previous.filter((n) => n._id !== id))
  }

  useEffect(() => {
    if (!token) return

    const socket = io(import.meta.env.VITE_BACKEND_URL || undefined, {
      auth: { token },
    })

    // The server sends this event to every connected user
    // whenever someone adds a recipe.
    socket.on('recipe.created', (recipe) => {
      setNotifications((previous) => [
        ...previous.filter((n) => n._id !== recipe._id),
        recipe,
      ])
      // Also refresh the homepage list so the new recipe shows up there.
      queryClient.invalidateQueries({ queryKey: ['recipes'] })
      // Hide the popup by itself after 15 seconds.
      setTimeout(() => dismiss(recipe._id), 15000)
    })

    // Cleanup: close the connection on logout or unmount.
    return () => {
      socket.disconnect()
    }
  }, [token, queryClient])

  if (!token) return null

  return (
    <div
      style={{
        position: 'fixed',
        top: 16,
        right: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        zIndex: 1000,
      }}
    >
      {notifications.map((notification) => (
        <div
          key={notification._id}
          style={{
            position: 'relative',
            background: '#fff',
            color: '#111',
            border: '1px solid #999',
            borderRadius: 6,
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
            minWidth: 260,
          }}
        >
          <Link
            to={`/recipe/${notification._id}`}
            onClick={() => dismiss(notification._id)}
            style={{
              display: 'block',
              padding: '12px 36px 12px 12px',
              color: '#0645ad',
              textDecoration: 'none',
            }}
          >
            <b>New recipe!</b>
            <br />
            {notification.title}
            <br />
            <small style={{ color: '#555' }}>by {notification.author}</small>
          </Link>
          <button
            onClick={() => dismiss(notification._id)}
            aria-label="Dismiss"
            style={{ position: 'absolute', top: 6, right: 6 }}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}