'use client'

import { Spinner } from '@/components/ui/spinner'
import { fetcher } from '@/lib/helpers'
import { useTvCarousel } from '@/hooks/useTvCarousel'
import DisplaySectionHeader from '@/components/display/DisplaySectionHeader'
import CarouselProgress from '@/components/display/CarouselProgress'
import useSWR from 'swr'
import { Images } from 'lucide-react'

export default function Gallery({ data: initialData, isLoading: initialLoading }) {
  const shouldFetch = initialData === undefined
  const { data: swrData, isLoading: swrLoading } = useSWR(
    shouldFetch ? '/api/gallery' : null,
    fetcher,
    {
      refreshInterval: 20000,
      revalidateOnFocus: true,
    },
  )

  const gallery = initialData !== undefined ? initialData : swrData || []
  const isLoading = initialLoading !== undefined ? initialLoading : swrLoading

  const { currentIndex: displayIndex, fade } = useTvCarousel(gallery.length, 8000, 400)

  if (isLoading && gallery.length === 0) {
    return (
      <div className="flex justify-center items-center p-10">
        <Spinner className="size-8 text-brand" />
      </div>
    )
  }

  if (gallery.length === 0) return null

  const current = gallery[displayIndex]

  return (
    <section className="p-2 md:p-3 flex flex-col gap-3 h-full w-full max-w-lg mx-auto">
      <DisplaySectionHeader
        icon={Images}
        title="Galeria"
        current={displayIndex + 1}
        total={gallery.length}
      />

      <div className="relative bg-gray-950 rounded-2xl overflow-hidden border-2 border-brand/50 flex-1 shadow-2xl flex items-center justify-center">
        {current?.path && (
          <img
            src={current.path}
            alt={current.title || 'Galeria'}
            className={`w-full h-full object-cover transition-all duration-700 ${
              fade ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
            }`}
          />
        )}

        {current?.title && (
          <div className="absolute bottom-0 inset-x-0 p-4 bg-linear-to-t from-black/90 via-black/50 to-transparent">
            <h3 className="text-base font-bold text-white drop-shadow-md line-clamp-2">
              {current.title}
            </h3>
          </div>
        )}
      </div>

      <CarouselProgress total={gallery.length} current={displayIndex} />
    </section>
  )
}
