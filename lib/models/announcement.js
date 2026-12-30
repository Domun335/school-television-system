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
    linkUrl: {
      type: String,
      trim: true,
      default: '',
    },
    expiresAt: {
      type: Date,
      default: null,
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

if (
  models.Announcement &&
  (!models.Announcement.schema?.paths?.type || !models.Announcement.schema?.paths?.expiresAt)
) {
  delete models.Announcement
}

export const Announcement = models.Announcement || model('Announcement', AnnouncementSchema)
