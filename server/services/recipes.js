import { Recipe } from '../db/models/recipe.js'

export async function createRecipe(userId, { title, ingredients, imageUrl }) {
  const recipe = new Recipe({ title, author: userId, ingredients, imageUrl })
  return await recipe.save()
}

async function listRecipes(
  query = {},
  { sortBy = 'createdAt', sortOrder = 'descending' } = {},
) {
  return await Recipe.find(query)
    .sort({ [sortBy]: sortOrder })
    .populate('author', 'username')
}

export const listAllRecipes = (options) => listRecipes({}, options)
export const listRecipesByAuthor = (authorId, options) =>
  listRecipes({ author: authorId }, options)

export const getRecipeById = (recipeId) =>
  Recipe.findById(recipeId).populate('author', 'username')

export async function updateRecipe(
  userId,
  recipeId,
  { title, ingredients, imageUrl },
) {
  return await Recipe.findOneAndUpdate(
    { _id: recipeId, author: userId },
    { $set: { title, ingredients, imageUrl } },
    { returnDocument: 'after' },
  )
}

export const deleteRecipe = (userId, recipeId) =>
  Recipe.deleteOne({ _id: recipeId, author: userId })