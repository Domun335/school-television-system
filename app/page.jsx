'use client'

import SubstitutionsList from '@/components/SubstitutionsList'
import NewsTicker from '@/components/NewsTicker'
import InfoBar from '@/components/InfoBar'

const SUBSTITUTIONS = [
  {
    id: 1,
    class: '1A',
    teacher: 'Pan Kowalski',
    subject: 'Matematyka',
    replacement: 'Pani Nowak',
    room: '105',
    startTime: '08:55',
    endTime: '09:40',
  },
  {
    id: 2,
    class: '2B',
    teacher: 'Pan Lewandowski',
    subject: 'Fizyka',
    replacement: 'Zastępstwo odwołane',
    startTime: '10:55',
    endTime: '11:40',
  },
  {
    id: 3,
    class: '3C',
    teacher: 'Pani Kamińska',
    subject: 'Język angielski',
    replacement: 'Pan Sosnowski',
    room: '203',
    startTime: '11:50',
    endTime: '12:35',
  },
  {
    id: 4,
    class: '1D',
    teacher: 'Pan Michalski',
    subject: 'Historia',
    replacement: 'Pani Zielińska',
    room: '104',
    startTime: '12:45',
    endTime: '13:30',
  },
]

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

export default function Home() {
  const googleSlidesId = '1uGyf5mgftcQtgpUxcXdSfFiMjN6Os3q3iux2XnWxNj4'

  const delayMs = 5000

  const embedUrl = `https://docs.google.com/presentation/d/${googleSlidesId}/embed?start=true&loop=true&delayms=${delayMs}&rm=minimal`

  return (
    <main className="bg-linear-to-br from-gray-900 via-black to-gray-800">
      <div className="w-full h-[calc(100vh-166px)] flex gap-2">
        <SubstitutionsList data={SUBSTITUTIONS} />
        <iframe
          src={embedUrl}
          className="w-full h-full bg-transparent"
          allowFullScreen
          title="Prezentacja Google Slides"
        />
      </div>

      <div className="max-w-full">
        <NewsTicker data={NEWS} />
        <InfoBar luckyNumber={0} />
      </div>
    </main>
  )
}
