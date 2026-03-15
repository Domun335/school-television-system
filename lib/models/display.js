import { Schema, model, models } from 'mongoose'

const DisplaySchema = new Schema(
  {
    leftContentType: {
      type: String,
      required: true,
      enum: ['none', 'announcement', 'substitutions', 'gallery', 'iframe'],
      default: 'none',
    },
    centerContentType: {
      type: String,
      required: true,
      enum: ['none', 'presentation', 'image', 'video'],
      default: 'none',
    },
    rightContentType: {
      type: String,
      required: true,
      enum: ['none', 'announcement', 'substitutions', 'gallery', 'iframe'],
      default: 'none',
    },
    luckyNumber: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
)

export const Display = models.Display || model('Display', DisplaySchema)
