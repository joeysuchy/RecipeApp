import { describe, test, before, beforeEach, after } from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import { Recipe } from '../db/models/recipe.js'
import { User } from '../db/models/user.js'
import {
  createRecipe,
  listAllRecipes,
  updateRecipe,
  deleteRecipe,
} from '../services/recipes.js'
import { createUser, loginUser } from '../services/users.js'

process.env.JWT_SECRET ??= 'test-secret'

let user

before(async () => {
  await mongoose.connect('mongodb://localhost:27017/recipeapp-test')
})

beforeEach(async () => {
  await Recipe.deleteMany({})
  await User.deleteMany({})
  user = await createUser({ username: 'sample', password: 'secret123' })
})

after(async () => {
  await mongoose.disconnect()
})

describe('creating recipes', () => {
  test('with all parameters should succeed', async () => {
    const recipe = await createRecipe(user._id, {
      title: 'Pancakes',
      ingredients: ['flour', 'eggs', 'milk'],
      imageUrl: 'https://example.com/pancakes.jpg',
    })
    assert.ok(recipe._id)
    const saved = await Recipe.findById(recipe._id)
    assert.equal(saved.title, 'Pancakes')
    assert.equal(saved.ingredients.length, 3)
    assert.equal(saved.author.toString(), user._id.toString())
  })

  test('without a title should fail', async () => {
    await assert.rejects(createRecipe(user._id, { ingredients: ['salt'] }), {
      name: 'ValidationError',
    })
  })

  test('without an author should fail', async () => {
    await assert.rejects(createRecipe(undefined, { title: 'Orphan recipe' }), {
      name: 'ValidationError',
    })
  })
})

describe('listing recipes', () => {
  test('should return newest first, with author usernames', async () => {
    await createRecipe(user._id, { title: 'First' })
    await createRecipe(user._id, { title: 'Second' })
    const recipes = await listAllRecipes()
    assert.equal(recipes.length, 2)
    assert.equal(recipes[0].title, 'Second')
    assert.equal(recipes[0].author.username, 'sample')
  })
})

describe('users', () => {
  test('should store a hashed password', async () => {
    const saved = await User.findById(user._id)
    assert.notEqual(saved.password, 'secret123')
  })

  test('login should return a token', async () => {
    const token = await loginUser({ username: 'sample', password: 'secret123' })
    assert.equal(token.split('.').length, 3)
  })

  test('login with a wrong password should fail', async () => {
    await assert.rejects(
      loginUser({ username: 'sample', password: 'wrong' }),
      { message: 'invalid username or password' },
    )
  })
})

describe('recipe ownership', () => {
  test("another user can't update my recipe", async () => {
    const other = await createUser({ username: 'other', password: 'secret123' })
    const recipe = await createRecipe(user._id, { title: 'Mine' })
    const result = await updateRecipe(other._id, recipe._id, { title: 'Hacked' })
    assert.equal(result, null)
    const saved = await Recipe.findById(recipe._id)
    assert.equal(saved.title, 'Mine')
  })

  test("another user can't delete my recipe", async () => {
    const other = await createUser({ username: 'other', password: 'secret123' })
    const recipe = await createRecipe(user._id, { title: 'Mine' })
    const { deletedCount } = await deleteRecipe(other._id, recipe._id)
    assert.equal(deletedCount, 0)
    assert.ok(await Recipe.findById(recipe._id))
  })
})