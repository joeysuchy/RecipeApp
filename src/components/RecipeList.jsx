import { Recipe } from './Recipe.jsx'

export function RecipeList({ recipes = [] }) {
  return (
    <div>
      {recipes.map((recipe) => (
        <div key={recipe._id}>
          <Recipe {...recipe} />
          <hr />
        </div>
      ))}
    </div>
  )
}