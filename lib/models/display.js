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
    colorTheme: {
      type: String,
      enum: ['amber', 'blue', 'emerald', 'rose', 'violet', 'cyan', 'orange'],
      default: 'amber',
      lowercase: true,
      trim: true,
    },
    weatherCity: {
      type: String,
      default: 'Warszawa',
      trim: true,
    },
    weatherLat: {
      type: Number,
      default: 52.23,
    },
    weatherLon: {
      type: Number,
      default: 21.01,
    },
    showWeather: {
      type: Boolean,
      default: true,
    },
    countdownTitle: {
      type: String,
      default: '',
      trim: true,
    },
    countdownDate: {
      type: String,
      default: '',
      trim: true,
    },
    showCountdown: {
      type: Boolean,
      default: false,
    },
    countdownAutoHide: {
      type: Boolean,
      default: false,
    },
    countdownHideAfterDays: {
      type: Number,
      default: 1,
    },
  },
  { timestamps: true },
)

if (
  models.Display &&
  (!models.Display.schema?.paths?.showNewsTicker ||
    !models.Display.schema?.paths?.weatherCity ||
    !models.Display.schema?.paths?.showCountdown ||
    !models.Display.schema?.paths?.countdownAutoHide)
) {
  delete models.Display
}

export const Display = models.Display || model('Display', DisplaySchema)
