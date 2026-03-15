'use client'

import { Spinner } from '@/components/ui/spinner'

import { useEffect, useRef } from 'react'
import { fetcher } from '@/lib/helpers'
import useSWR from 'swr'

export default function Iframe() {
  const { data, error, isLoading } = useSWR('/api/iframe', fetcher)
  const iframeRef = useRef(null)

  useEffect(() => {
    if (iframeRef.current && data?.style) {
      iframeRef.current.style.cssText = data.style
    }
  }, [data])

  if (isLoading) return <Spinner />
  if (error || !data?.src) return <div className="p-4 text-red-500">Błąd danych.</div>

  return <iframe ref={iframeRef} src={data.src} className="max-w-2xl" loading="lazy" />
}
