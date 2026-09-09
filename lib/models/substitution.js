import { Schema, model, models } from 'mongoose'

const SubstitutionSchema = new Schema(
  {
    className: {
      type: String,
      required: true,
      trim: true,
    },
    teacher: {
      type: String,
      required: true,
      trim: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    replacement: {
      type: String,
      required: true,
      trim: true,
    },
    room: {
      type: String,
      required: true,
      trim: true,
    },
    startTime: {
      type: String,
      required: true,
      trim: true,
    },
    endTime: {
      type: String,
      required: true,
      trim: true,
    },
    lessonNumber: {
      type: Number,
      min: 1,
      max: 15,
      default: null,
    },
    note: {
      type: String,
      trim: true,
      default: '',
    },
    date: {
      type: Date,
      default: () => new Date(),
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true },
)

SubstitutionSchema.index({ date: -1, createdAt: -1 })

export const Substitution = models.Substitution || model('Substitution', SubstitutionSchema)
