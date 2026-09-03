import { Schema, model, models } from 'mongoose'

const CenterContentSchema = new Schema(
  {
    path: { type: String, required: true },
    typ: {
      type: String,
      enum: ['none', 'presentation', 'image', 'video'],
      default: 'none',
      lowercase: true,
      trim: true,
      unique: true,
    },
    timePerSlide: { type: Number, default: 10 },
  },
  { timestamps: true },
)

export const CenterContent =
  models.CenterContent || model('CenterContent', CenterContentSchema)
