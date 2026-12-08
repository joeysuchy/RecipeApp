import mongoose from 'mongoose'
const { Schema } = mongoose

const recipeSchema = new Schema(
  {
    title: { type: String, required: true },
    author: { type: Schema.Types.ObjectId, ref: 'user', required: true },
    ingredients: { type: [String], default: [] },
    imageUrl: String,
    likes: [{ type: Schema.Types.ObjectId, ref: 'user' }],
  },
  { timestamps: true },
)

export const Recipe = mongoose.model('recipe', recipeSchema)