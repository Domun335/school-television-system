'use client'

import SubstitutionsList from '@/components/SubstitutionsList'
import NewsTicker from '@/components/NewsTicker'
import InfoBar from '@/components/InfoBar'

export default function Home() {
  const googleSlidesId = '1uGyf5mgftcQtgpUxcXdSfFiMjN6Os3q3iux2XnWxNj4'

  const delayMs = 5000

  const embedUrl = `https://docs.google.com/presentation/d/${googleSlidesId}/embed?start=true&loop=true&delayms=${delayMs}&rm=minimal`

  return (
    <main className="bg-linear-to-br from-gray-900 via-black to-gray-800">
      <div className="w-full h-[calc(100vh-166px)] flex gap-2">
        <SubstitutionsList />
        <iframe
          src={embedUrl}
          className="w-full h-full bg-transparent"
          allowFullScreen
          title="Prezentacja Google Slides"
        />
      </div>

      <div className="max-w-full">
        <NewsTicker />
        <InfoBar />
      </div>
    </main>
  )
}
