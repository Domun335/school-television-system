import { Schema, model, models } from 'mongoose'

const IframeSchema = new Schema(
  {
    src: { type: String, required: true },
    style: { type: String },
  },
  { timestamps: true },
)

export const Iframe = models.Iframe || model('Iframe', IframeSchema)
