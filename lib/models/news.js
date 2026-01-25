import { Schema, model, models } from 'mongoose'

const NewsSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
)

export const News = models.News || model('News', NewsSchema)
