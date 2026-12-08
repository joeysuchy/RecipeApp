import { Link } from 'react-router-dom'

export function Recipe({
  _id,
  title,
  ingredients = [],
  imageUrl,
  author,
  likes = [],
}) {
  return (
    <article style={{ marginBottom: 24 }}>
      <h3>
        <Link to={`/recipe/${_id}`}>{title}</Link>
      </h3>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-start',
          gap: 24,
        }}
      >
        {imageUrl && (
          <img
            src={imageUrl}
            alt={title}
            style={{ maxWidth: 300, maxHeight: 200 }}
          />
        )}
        {ingredients.length > 0 && (
          <div>
            <b>Ingredients</b>
            <ul style={{ marginTop: 4 }}>
              {ingredients.map((ingredient, index) => (
                <li key={index}>{ingredient}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {author && (
        <div style={{ marginTop: 8 }}>
          <em>
            Shared by <strong>{author.username}</strong>
          </em>
        </div>
      )}
      <div style={{ marginTop: 8 }}>
        <b>
          {likes.length} {likes.length === 1 ? 'like' : 'likes'}
        </b>
      </div>
    </article>
  )
}