import { Schema, model, models } from 'mongoose'

const AnnouncementSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['announcement', 'ticker'],
      default: 'announcement',
      lowercase: true,
      trim: true,
    },
    priority: {
      type: Number,
      default: 0,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
  },
  { timestamps: true },
)

AnnouncementSchema.index({ type: 1, priority: -1, createdAt: -1 })
AnnouncementSchema.index({ type: 1, createdAt: -1 })
AnnouncementSchema.index({ priority: -1, createdAt: -1 })

if (models.Announcement && !models.Announcement.schema?.paths?.type) {
  delete models.Announcement
}

export const Announcement = models.Announcement || model('Announcement', AnnouncementSchema)
