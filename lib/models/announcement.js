import { Schema, model, models } from 'mongoose'

const AnnouncementSchema = new Schema(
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
  { timestamps: true }
)

export const Announcement =
  models.Announcement || model('Announcement', AnnouncementSchema)
