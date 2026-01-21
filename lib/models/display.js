import { Schema, model, models } from 'mongoose'

const DisplaySchema = new Schema(
  {
    additionalContentType: {
      type: String,
      required: true,
      enum: ['none', 'announcement', 'substitutions', 'tiktok', 'instagram'],
      default: 'none',
    },
    presentationId: {
      type: String,
    },
    luckynumber: {
      type: Number,
      default: 0,
    },
    tiktokLink: {
      type: String,
    },
    instagramLink: {
      type: String,
    },
  },
  { timestamps: true }
)

export const Display = models.Display || model('Display', DisplaySchema)
