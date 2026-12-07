import { Post } from '../db/models/post.js'

export async function createPost(userId, { title, contents, tags }) {
  const post = new Post({ title, author: userId, contents, tags })
  return await post.save()
}

async function listPosts(
  query = {},
  { sortBy = 'createdAt', sortOrder = 'descending' } = {},
) {
  return await Post.find(query)
    .sort({ [sortBy]: sortOrder })
    .populate('author', 'username')
}

export const listAllPosts = (options) => listPosts({}, options)
export const listPostsByAuthor = (authorId, options) =>
  listPosts({ author: authorId }, options)
export const listPostsByTag = (tags, options) => listPosts({ tags }, options)

export const getPostById = (postId) =>
  Post.findById(postId).populate('author', 'username')

export async function updatePost(userId, postId, { title, contents, tags }) {
  return await Post.findOneAndUpdate(
    { _id: postId, author: userId },
    { $set: { title, contents, tags } },
    { returnDocument: 'after' },
  )
}

export const deletePost = (userId, postId) =>
  Post.deleteOne({ _id: postId, author: userId })