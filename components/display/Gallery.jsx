'use client'

import { Spinner } from '@/components/ui/spinner'
import { fetcher } from '@/lib/helpers'
import { useTvCarousel } from '@/hooks/useTvCarousel'
import useSWR from 'swr'
import { Images } from 'lucide-react'

export default function Gallery() {
  const { data, isLoading } = useSWR('/api/gallery', fetcher, {
    refreshInterval: 20000,
    revalidateOnFocus: true,
  })
  const gallery = data || []

  const { currentIndex: displayIndex, fade } = useTvCarousel(gallery.length, 8000, 400)

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-10">
        <Spinner className="size-8 text-amber-500" />
      </div>
    )
  }

  if (gallery.length === 0) return null

  const current = gallery[displayIndex]

  return (
    <section className="p-2 md:p-3 flex flex-col gap-3 h-full w-full max-w-lg mx-auto">
      <div className="flex items-center justify-between bg-linear-to-r from-[#ffc020] via-amber-500 to-orange-500 rounded-xl p-3.5 shadow-lg border-l-4 border-yellow-200 text-gray-950">
        <h2 className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
          <Images className="size-5 text-gray-950" />
          <span>Galeria</span>
        </h2>
        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-black/15 text-gray-950">
          {displayIndex + 1} / {gallery.length}
        </span>
      </div>

      <div className="relative bg-gray-950 rounded-2xl overflow-hidden border-2 border-amber-500/50 flex-1 shadow-2xl flex items-center justify-center">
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

      {gallery.length > 1 && (
        <div className="flex gap-1.5 mt-auto">
          {gallery.map((_, idx) => (
            <div
              key={idx}
              className={`h-1 flex-1 rounded-full transition-all duration-500 ${
                idx === displayIndex ? 'bg-amber-400 shadow-sm shadow-amber-400' : 'bg-gray-800'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  )
}
