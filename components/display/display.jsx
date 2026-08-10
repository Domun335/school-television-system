'use client'

import Substitutions from '@/components/display/Substitutions'
import Announcements from '@/components/display/announcement'
import Presentation from '@/components/display/Presentation'
import NewsTicker from '@/components/display/NewsTicker'
import ImageView from '@/components/display/ImageView'
import Gallery from '@/components/display/Gallery'
import Iframe from '@/components/display/Iframe'
import Video from '@/components/display/Video'
import { fetcher } from '@/lib/helpers'
import useSWR from 'swr'

import dynamic from 'next/dynamic'
const InfoBar = dynamic(() => import('@/components/display/InfoBar'), { ssr: false })

export default function Display() {
  const { data } = useSWR('/api/display', fetcher)

  const renderAdditionalContent = (type) => {
    switch (type) {
      case 'none':
        return null
      case 'announcement':
        return <Announcements />
      case 'substitutions':
        return <Substitutions />
      case 'gallery':
        return <Gallery />
      case 'iframe':
        return <Iframe />
      default:
        return null
    }
  }

  const renderCenterContent = (type) => {
    switch (type) {
      case 'none':
        return null
      case 'presentation':
        return <Presentation />
      case 'image':
        return <ImageView />
      case 'video':
        return <Video />
      default:
        return null
    }
  }

  return (
    <main className="bg-linear-to-br from-gray-900 via-black to-gray-800">
      <div className="w-full h-[calc(100vh-166px)] flex justify-center items-center gap-2">
        {renderAdditionalContent(data?.leftContentType)}

        {renderCenterContent(data?.centerContentType)}

        {renderAdditionalContent(data?.rightContentType)}
      </div>

      <div className="max-w-full">
        <NewsTicker />
        <InfoBar luckyNumber={data?.luckyNumber} />
      </div>
    </main>
  )
}
