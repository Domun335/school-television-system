import { Schema, model, models } from 'mongoose'

const DisplaySchema = new Schema(
  {
    leftContentType: {
      type: String,
      required: true,
      enum: ['none', 'announcement', 'substitutions', 'gallery', 'iframe'],
      default: 'none',
      lowercase: true,
      trim: true,
    },
    centerContentType: {
      type: String,
      required: true,
      enum: ['none', 'presentation', 'image', 'video'],
      default: 'none',
      lowercase: true,
      trim: true,
    },
    rightContentType: {
      type: String,
      required: true,
      enum: ['none', 'announcement', 'substitutions', 'gallery', 'iframe'],
      default: 'none',
      lowercase: true,
      trim: true,
    },
    luckyNumber: {
      type: Number,
      default: 0,
    },
    showNewsTicker: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
)

if (models.Display && !models.Display.schema?.paths?.showNewsTicker) {
  delete models.Display
}

export const Display = models.Display || model('Display', DisplaySchema)
