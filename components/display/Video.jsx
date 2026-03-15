'use client'

import { Spinner } from '@/components/ui/spinner'

import useSWR from 'swr'
import { fetcher } from '@/lib/helpers'

export default function Video() {
  const { data, error, isLoading } = useSWR('/api/centerContent?typ=video', fetcher)

  if (isLoading) return <Spinner />
  if (error || !data?.path) return <div className="p-4 text-red-500">Błąd danych.</div>

  return (
    <video
      src={data.path}
      className="h-full w-full"
      autoPlay="autoplay"
      playsInline="playsinline"
      loop={true}
      muted={true}
    />
  )
}
