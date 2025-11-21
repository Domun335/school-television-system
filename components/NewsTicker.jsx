'use client'

const NEWS = [
  {
    id: 1,
    title: 'Konkurs matematyczny',
    content:
      'Zapraszamy do udziału w międzyszkolnym konkursie matematycznym. Zgłoszenia do 30 listopada!',
  },
  {
    id: 2,
    title: 'Mecz piłki nożnej',
    content: 'Jutro o godz. 16:00 mecz z LO nr 2. Zapraszamy kibiców!',
  },
  {
    id: 3,
    title: 'Zmiana harmonogramu',
    content: 'Przerwa obiadowa przedłużona o 15 minut z powodu pracowniczego zebrania.',
  },
  {
    id: 4,
    title: 'Biblioteka',
    content:
      'Nowe książki czekają na Was! Zapraszamy do odwiedzenia biblioteki szkolnej.',
  },
]

export default function NewsTicker() {
  return (
    <div className="bg-linear-to-r from-gray-900 via-gray-800 to-gray-900 border-y border-gray-700 py-2 overflow-hidden text-lg">
      <div className="flex animate-scroll-infinite">
        {NEWS.map((item, idx) => (
          <div
            key={`first-${item.id}-${idx}`}
            className="inline-flex items-center gap-2 text-gray-300 whitespace-nowrap px-4"
          >
            <span className="font-semibold">
              {item.title} - {item.content}
            </span>
            <span className="text-gray-600">•</span>
          </div>
        ))}

        {NEWS.map((item, idx) => (
          <div
            key={`second-${item.id}-${idx}`}
            className="inline-flex items-center gap-2 text-gray-300 whitespace-nowrap px-4"
          >
            <span className="font-semibold">
              {item.title} - {item.content}
            </span>
            <span className="text-gray-600">•</span>
          </div>
        ))}

        {NEWS.map((item, idx) => (
          <div
            key={`third-${item.id}-${idx}`}
            className="inline-flex items-center gap-2 text-gray-300 whitespace-nowrap px-4"
          >
            <span className="font-semibold">{item.title}</span>
            <span className="text-gray-600">•</span>
          </div>
        ))}
      </div>
    </div>
  )
}
