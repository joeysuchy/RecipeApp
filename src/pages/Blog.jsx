import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { jwtDecode } from 'jwt-decode'
import { getPosts } from '../api/posts.js'
import { CreatePost } from '../components/CreatePost.jsx'
import { PostList } from '../components/PostList.jsx'
import { useAuth } from '../contexts/AuthContext.jsx'

export function Blog() {
  const [token, setToken] = useAuth()
  const postsQuery = useQuery({
    queryKey: ['posts'],
    queryFn: () => getPosts(),
  })
  const posts = postsQuery.data ?? []

  return (
    <div style={{ padding: 16 }}>
      <h1>My Blog</h1>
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
      <br />
      <CreatePost />
      <hr />
      {postsQuery.isLoading && <p>Loading...</p>}
      {postsQuery.isError && <p>Could not load posts.</p>}
      <PostList posts={posts} />
    </div>
  )
}