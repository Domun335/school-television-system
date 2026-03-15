'use client'

import { Spinner } from '@/components/ui/spinner'

import useSWR from 'swr'
import { fetcher } from '@/lib/helpers'
import Image from 'next/image'

export default function ImageView() {
  const { data, error, isLoading } = useSWR('/api/centerContent?typ=image', fetcher)

  if (isLoading) return <Spinner />
  if (error || !data?.path) return <div className="p-4 text-red-500">Błąd danych.</div>

  return (
    <Image
      src={data.path}
      alt=""
      width={500}
      height={500}
      className="h-full w-full object-cover"
    />
  )
}
