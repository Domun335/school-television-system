import { Schema, model, models } from 'mongoose'

const LessonItemSchema = new Schema(
  {
    lesson: { type: Number, required: true },
    startTime: { type: String, required: true, trim: true },
    endTime: { type: String, required: true, trim: true },
  },
  { _id: false },
)

const defaultLessons = [
  { lesson: 1, startTime: '08:00', endTime: '08:45' },
  { lesson: 2, startTime: '08:50', endTime: '09:35' },
  { lesson: 3, startTime: '09:45', endTime: '10:30' },
  { lesson: 4, startTime: '10:45', endTime: '11:30' },
  { lesson: 5, startTime: '11:45', endTime: '12:30' },
  { lesson: 6, startTime: '12:45', endTime: '13:30' },
  { lesson: 7, startTime: '13:40', endTime: '14:25' },
  { lesson: 8, startTime: '14:30', endTime: '15:15' },
  { lesson: 9, startTime: '15:20', endTime: '16:05' },
  { lesson: 10, startTime: '16:10', endTime: '16:55' },
]

const LessonScheduleSchema = new Schema(
  {
    lessons: {
      type: [LessonItemSchema],
      default: defaultLessons,
    },
  },
  { timestamps: true },
)

export const LessonSchedule =
  models.LessonSchedule || model('LessonSchedule', LessonScheduleSchema)

export { defaultLessons }
