'use client'

import { Spinner } from '@/components/ui/spinner'
import { Globe } from 'lucide-react'
import { useMemo } from 'react'
import { fetcher } from '@/lib/helpers'
import { transformEmbedUrl, detectEmbedPlatform, sanitizeCssProperties } from '@/lib/embedHelper'
import useSWR from 'swr'

export default function Iframe({ data: initialData, isLoading: initialLoading }) {
  const shouldFetch = initialData === undefined
  const { data: swrData, error, isLoading: swrLoading } = useSWR(
    shouldFetch ? '/api/iframe' : null,
    fetcher,
    {
      refreshInterval: 30000,
      revalidateOnFocus: true,
    },
  )

  const data = initialData !== undefined ? initialData : swrData
  const isLoading = initialLoading !== undefined ? initialLoading : swrLoading

  const resolvedSrc = transformEmbedUrl(data?.src || '')
  const platform = detectEmbedPlatform(resolvedSrc)
  const safeStyle = useMemo(() => sanitizeCssProperties(data?.style), [data?.style])

  if (isLoading && !data) {
    return (
      <div className="flex items-center justify-center h-full w-full p-8">
        <Spinner className="size-10 text-brand" />
      </div>
    )
  }

  if (error || !resolvedSrc) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center h-full w-full max-w-md mx-auto bg-gray-900/60 border border-gray-800/80 rounded-2xl backdrop-blur-xs">
        <Globe className="size-12 text-gray-500 mb-3 stroke-[1.5]" />
        <h3 className="text-base font-bold text-gray-200">Komponent Iframe</h3>
        <p className="text-xs text-gray-400 mt-1 max-w-xs leading-relaxed">
          Skonfiguruj adres URL lub wklej link do posta (np. Instagram, YouTube, strona WWW) w panelu administracyjnym.
        </p>
      </div>
    )
  }

  return (
    <section className="h-full w-full flex items-center justify-center p-2 md:p-3 overflow-hidden">
      <div className="relative w-full h-full flex items-center justify-center">
        <iframe
          src={resolvedSrc}
          style={safeStyle}
          className={`w-full h-full rounded-2xl border border-gray-800/80 shadow-2xl ${
            platform === 'instagram' ? 'bg-transparent max-w-lg mx-auto' : 'bg-white'
          }`}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation"
        />
      </div>
    </section>
  )
}
