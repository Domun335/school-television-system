'use client'

import { Spinner } from '@/components/ui/spinner'
import useSWR from 'swr'
import { fetcher } from '@/lib/helpers'

export default function ImageView({ data: initialData, isLoading: initialLoading }) {
  const shouldFetch = initialData === undefined
  const { data: swrData, error, isLoading: swrLoading } = useSWR(
    shouldFetch ? '/api/centerContent?typ=image' : null,
    fetcher,
    {
      refreshInterval: 20000,
      revalidateOnFocus: true,
    },
  )

  const data = initialData !== undefined ? initialData : swrData
  const isLoading = initialLoading !== undefined ? initialLoading : swrLoading

  if (isLoading && !data) {
    return (
      <div className="flex items-center justify-center h-full w-full">
        <Spinner className="size-8 text-brand" />
      </div>
    )
  }

  if (error || !data?.path) {
    return (
      <div className="p-8 text-center text-gray-400 bg-gray-900/40 rounded-xl border border-gray-800">
        Brak aktywnego obrazu. Wgraj plik w panelu administracyjnym.
      </div>
    )
  }

  return (
    <div className="h-full w-full flex items-center justify-center overflow-hidden rounded-xl bg-black">
      <img
        src={data.path}
        alt="Widok centralny"
        className="max-h-full max-w-full object-contain shadow-2xl"
      />
    </div>
  )
}
