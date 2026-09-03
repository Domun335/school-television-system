'use client'

import { Spinner } from '@/components/ui/spinner'
import dynamic from 'next/dynamic'
import useSWR from 'swr'
import { fetcher } from '@/lib/helpers'

const PdfViewer = dynamic(() => import('@/components/PdfViewer'), {
  ssr: false,
})

export default function Presentation() {
  const { data, error, isLoading } = useSWR(
    '/api/centerContent?typ=presentation',
    fetcher,
    {
      refreshInterval: 20000,
      revalidateOnFocus: true,
    }
  )

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full w-full">
        <Spinner className="size-8 text-amber-500" />
      </div>
    )
  }

  if (error || !data?.path) {
    return (
      <div className="p-8 text-center text-gray-400 bg-gray-900/40 rounded-xl border border-gray-800">
        Brak aktywnej prezentacji PDF. Wgraj plik w panelu administracyjnym.
      </div>
    )
  }

  return <PdfViewer path={data.path} timePerSlide={data.timePerSlide || 10} />
}
