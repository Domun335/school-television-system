import { Schema, model, models } from 'mongoose'

const SubstitutionSchema = new Schema(
  {
    className: {
      type: String,
      required: true,
    },
    teacher: {
      type: String,
      required: true,
    },
    subject: {
      type: String,
      required: true,
    },
    replacement: {
      type: String,
      required: true,
    },
    room: {
      type: String,
      required: true,
    },
    startTime: {
      type: String,
      required: true,
    },
    endTime: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
)

export const Substitution =
  models.Substitution || model('Substitution', SubstitutionSchema)
