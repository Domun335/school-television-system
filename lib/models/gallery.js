import { Schema, model, models } from 'mongoose'

const GallerySchema = new Schema(
  {
    title: { type: String },
    path: { type: String, required: true },
  },
  { timestamps: true },
)

export const Gallery = models.Gallery || model('Gallery', GallerySchema)
