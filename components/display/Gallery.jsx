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

  const { currentIndex: displayIndex, fade } = useTvCarousel(gallery.length, 8000, 350)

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
    <section className="p-1.5 flex flex-col gap-3 h-full w-full">
      <DisplaySectionHeader
        icon={Images}
        title="Galeria"
        current={displayIndex + 1}
        total={gallery.length}
      />

      <div className="relative bg-[#121621] rounded-2xl overflow-hidden border border-white/10 flex-1 flex items-center justify-center">
        {current?.path && (
          <img
            src={current.path}
            alt={current.title || 'Galeria'}
            className={`w-full h-full object-cover transition-opacity duration-500 ${
              fade ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {current?.title && (
          <div className="absolute bottom-0 inset-x-0 p-4 bg-linear-to-t from-black/85 via-black/40 to-transparent">
            <h3 className="text-base xl:text-lg font-bold text-white line-clamp-2">
              {current.title}
            </h3>
          </div>
        )}
      </div>

      <CarouselProgress total={gallery.length} current={displayIndex} />
    </section>
  )
}
