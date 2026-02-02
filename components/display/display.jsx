'use client'

import { Spinner } from '@/components/ui/spinner'

import SocialMedia from '@/components/display/socialMedia'
import Substitutions from '@/components/display/Substitutions'
import Announcements from '@/components/display/announcement'
import NewsTicker from '@/components/display/NewsTicker'
import InfoBar from '@/components/display/InfoBar'
import { fetcher } from '@/lib/helpers'
import useSWR from 'swr'

export default function Display() {
  const { data } = useSWR('/api/display', fetcher)
  const { data: news } = useSWR('/api/news', fetcher)
  const { data: substitution } = useSWR('/api/substitution', fetcher)
  const { data: announcement } = useSWR('/api/announcement', fetcher)

  const delayMs = 5000

  const embedUrl = `https://docs.google.com/presentation/d/${data?.presentationId}/embed?start=true&loop=true&delayms=${delayMs}&rm=minimal`

  const renderAdditionalContent = (type) => {
    switch (type) {
      case 'none':
        return null
      case 'announcement':
        if (announcement) return <Announcements data={announcement} />
        break
      case 'substitutions':
        if (substitution) return <Substitutions data={substitution} />
        break
      case 'instagram':
        return <SocialMedia url={data?.instagramLink} />
      default:
        return null
    }
  }

  return (
    <main className="bg-linear-to-br from-gray-900 via-black to-gray-800">
      <div className="w-full h-[calc(100vh-166px)] flex justify-center items-center gap-2">
        {renderAdditionalContent(data?.additionalContentType)}

        {data?.presentationId ? (
          <iframe
            src={embedUrl}
            className="w-full h-full bg-transparent"
            allowFullScreen
            title="Prezentacja Google Slides"
          />
        ) : (
          <Spinner className="size-8" />
        )}
      </div>

      <div className="max-w-full">
        <NewsTicker data={news} />
        <InfoBar luckyNumber={data?.luckynumber} />
      </div>
    </main>
  )
}
