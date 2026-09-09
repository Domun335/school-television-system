export const LESSON_PRESETS = [
  { lesson: 1, startTime: '08:00', endTime: '08:45', label: 'Lekcja 1 (08:00 - 08:45)' },
  { lesson: 2, startTime: '08:50', endTime: '09:35', label: 'Lekcja 2 (08:50 - 09:35)' },
  { lesson: 3, startTime: '09:45', endTime: '10:30', label: 'Lekcja 3 (09:45 - 10:30)' },
  { lesson: 4, startTime: '10:45', endTime: '11:30', label: 'Lekcja 4 (10:45 - 11:30)' },
  { lesson: 5, startTime: '11:45', endTime: '12:30', label: 'Lekcja 5 (11:45 - 12:30)' },
  { lesson: 6, startTime: '12:45', endTime: '13:30', label: 'Lekcja 6 (12:45 - 13:30)' },
  { lesson: 7, startTime: '13:40', endTime: '14:25', label: 'Lekcja 7 (13:40 - 14:25)' },
  { lesson: 8, startTime: '14:30', endTime: '15:15', label: 'Lekcja 8 (14:30 - 15:15)' },
  { lesson: 9, startTime: '15:20', endTime: '16:05', label: 'Lekcja 9 (15:20 - 16:05)' },
  { lesson: 10, startTime: '16:10', endTime: '16:55', label: 'Lekcja 10 (16:10 - 16:55)' },
]

export function getLessonTimes(lessonNumber) {
  const num = Number(lessonNumber)
  return LESSON_PRESETS.find((p) => p.lesson === num) || null
}
