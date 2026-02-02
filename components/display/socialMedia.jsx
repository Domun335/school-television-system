'use client'

import { Spinner } from '@/components/ui/spinner'
import { useEffect, useState } from 'react'

export default function SocialMedia({ url }) {
  const [embedUrl, setEmbedUrl] = useState('')

  useEffect(() => {
    const cleanUrl = url.split('?')[0]

    if (cleanUrl.includes('/reel/')) {
      const shortcode = cleanUrl.split('/reel/')[1]?.split('/')[0]
      setEmbedUrl(`https://www.instagram.com/reel/${shortcode}/embed`)
    } else if (cleanUrl.includes('/p/')) {
      const shortcode = cleanUrl.split('/p/')[1]?.split('/')[0]
      setEmbedUrl(`https://www.instagram.com/p/${shortcode}/embed`)
    }
  }, [url])

  if (!embedUrl) return <Spinner />

  return (
    <div className="h-full flex justify-center items-center">
      <iframe
        src={embedUrl}
        allowFullScreen
        className="shadow-xl border-0"
        title="Instagram embed"
        loading="lazy"
        width={460}
        height="100%"
        scrolling="no"
      />
    </div>
  )
}
