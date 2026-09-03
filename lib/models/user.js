import { Schema, model, models } from 'mongoose'

const UserSchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['admin', 'editor'],
      default: 'editor',
      lowercase: true,
      trim: true,
    },
  },
  { timestamps: true },
)

if (models.User && !models.User.schema?.paths?.role) {
  delete models.User
}

export const User = models.User || model('User', UserSchema)
