import { Post } from './Post.jsx'

export function PostList({ posts = [] }) {
  return (
    <div>
      {posts.map((post) => (
        <div key={post._id}>
          <Post {...post} />
          <hr />
        </div>
      ))}
    </div>
  )
}