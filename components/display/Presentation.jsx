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
  )

  if (isLoading) return <Spinner />
  if (error || !data?.path) return <div className="p-4 text-red-500">Błąd danych.</div>

  return <PdfViewer path={data.path} timePerSlide={data.timePerSlide} />
}
