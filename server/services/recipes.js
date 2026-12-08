import mongoose from 'mongoose'
import { Recipe } from '../db/models/recipe.js'

export async function createRecipe(userId, { title, ingredients, imageUrl }) {
  const recipe = new Recipe({ title, author: userId, ingredients, imageUrl })
  return await recipe.save()
}

async function listRecipes(
  query = {},
  { sortBy = 'createdAt', sortOrder = 'descending' } = {},
) {
  const direction = ['ascending', 'asc'].includes(sortOrder) ? 1 : -1

  if (sortBy === 'likes') {
    // Aggregation: count the likes on each recipe, then sort by that count.
    // aggregate() does not cast strings to ObjectIds, so we do it ourselves.
    const match = query.author
      ? { author: new mongoose.Types.ObjectId(query.author) }
      : {}
    const recipes = await Recipe.aggregate([
      { $match: match },
      { $addFields: { likeCount: { $size: { $ifNull: ['$likes', []] } } } },
      { $sort: { likeCount: direction, createdAt: -1 } },
    ])
    return await Recipe.populate(recipes, {
      path: 'author',
      select: 'username',
    })
  }

  return await Recipe.find(query)
    .sort({ [sortBy]: direction })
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

export const likeRecipe = (userId, recipeId) =>
  Recipe.findByIdAndUpdate(
    recipeId,
    { $addToSet: { likes: userId } },
    { returnDocument: 'after' },
  ).populate('author', 'username')