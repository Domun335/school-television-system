import { Schema, model, models } from 'mongoose'

const IframeSchema = new Schema(
  {
    src: { type: String, default: '', trim: true },
    style: { type: String, default: '', trim: true },
  },
  { timestamps: true },
)

export const Iframe = models.Iframe || model('Iframe', IframeSchema)
