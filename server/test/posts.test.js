import { describe, test, before, beforeEach, after } from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import { Post } from '../db/models/post.js'
import { User } from '../db/models/user.js'
import {
  createPost,
  listAllPosts,
  updatePost,
  deletePost,
} from '../services/posts.js'
import { createUser, loginUser } from '../services/users.js'

process.env.JWT_SECRET ??= 'test-secret'

let user

before(async () => {
  await mongoose.connect('mongodb://localhost:27017/blog-test')
})

beforeEach(async () => {
  await Post.deleteMany({})
  await User.deleteMany({})
  user = await createUser({ username: 'sample', password: 'secret123' })
})

after(async () => {
  await mongoose.disconnect()
})

describe('creating posts', () => {
  test('with all parameters should succeed', async () => {
    const post = await createPost(user._id, {
      title: 'Hello Mongoose',
      contents: 'This post is stored in MongoDB.',
      tags: ['mongoose'],
    })
    assert.ok(post._id)
    const saved = await Post.findById(post._id)
    assert.equal(saved.title, 'Hello Mongoose')
    assert.equal(saved.author.toString(), user._id.toString())
  })

  test('without a title should fail', async () => {
    await assert.rejects(createPost(user._id, { contents: 'No title' }), {
      name: 'ValidationError',
    })
  })

  test('without an author should fail', async () => {
    await assert.rejects(createPost(undefined, { title: 'Orphan post' }), {
      name: 'ValidationError',
    })
  })
})

describe('listing posts', () => {
  test('should return newest first by default', async () => {
    await createPost(user._id, { title: 'First' })
    await createPost(user._id, { title: 'Second' })
    const posts = await listAllPosts()
    assert.equal(posts.length, 2)
    assert.equal(posts[0].title, 'Second')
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

describe('post ownership', () => {
  test("another user can't update my post", async () => {
    const other = await createUser({ username: 'other', password: 'secret123' })
    const post = await createPost(user._id, { title: 'Mine' })
    const result = await updatePost(other._id, post._id, { title: 'Hacked' })
    assert.equal(result, null)
    const saved = await Post.findById(post._id)
    assert.equal(saved.title, 'Mine')
  })

  test("another user can't delete my post", async () => {
    const other = await createUser({ username: 'other', password: 'secret123' })
    const post = await createPost(user._id, { title: 'Mine' })
    const { deletedCount } = await deletePost(other._id, post._id)
    assert.equal(deletedCount, 0)
    assert.ok(await Post.findById(post._id))
  })
})