'use client'

import { Spinner } from '@/components/ui/spinner'
import { Globe } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { fetcher } from '@/lib/helpers'
import useSWR from 'swr'

export default function Iframe() {
  const { data, error, isLoading } = useSWR('/api/iframe', fetcher, {
    refreshInterval: 30000,
    revalidateOnFocus: true,
  })
  const iframeRef = useRef(null)

  useEffect(() => {
    if (iframeRef.current && data?.style) {
      iframeRef.current.style.cssText = data.style
    }
  }, [data])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full w-full p-8">
        <Spinner className="size-10 text-amber-500" />
      </div>
    )
  }

  if (error || !data?.src) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center h-full w-full max-w-md mx-auto bg-gray-900/60 border border-gray-800/80 rounded-2xl backdrop-blur-xs">
        <Globe className="size-12 text-gray-500 mb-3 stroke-[1.5]" />
        <h3 className="text-base font-bold text-gray-200">Komponent Iframe</h3>
        <p className="text-xs text-gray-400 mt-1 max-w-xs leading-relaxed">
          Skonfiguruj adres URL w panelu administracyjnym, aby wyświetlić zawartość widżetu na tablicy.
        </p>
      </div>
    )
  }

  return (
    <section className="h-full w-full flex items-center justify-center p-2 md:p-3 overflow-hidden">
      <iframe
        ref={iframeRef}
        src={data.src}
        className="w-full h-full rounded-xl border border-gray-700/60 shadow-xl bg-white"
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        sandbox="allow-scripts allow-same-origin allow-forms"
      />
    </section>
  )
}
