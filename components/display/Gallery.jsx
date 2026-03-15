'use client'

import { Spinner } from '@/components/ui/spinner'
import { useState, useEffect } from 'react'
import { fetcher } from '@/lib/helpers'
import useSWR from 'swr'

export default function Gallery() {
  const { data, isLoading } = useSWR('/api/gallery', fetcher)
  const gallery = data || []

  const [displayIndex, setDisplayIndex] = useState(0)

  useEffect(() => {
    if (gallery.length <= 1) return

    const interval = setInterval(() => {
      setDisplayIndex((prev) => (prev + 1) % gallery.length)
    }, 8000)

    return () => clearInterval(interval)
  }, [gallery.length])

  if (isLoading)
    return (
      <div className="flex justify-center p-10">
        <Spinner />
      </div>
    )
  if (gallery.length === 0) return null

  const current = gallery[displayIndex]

  return (
    <section className="p-4 flex flex-col gap-4 h-full min-w-80 max-w-md mx-auto">
      <div className="relative bg-gray-900 rounded-xl overflow-hidden border border-gray-700 aspect-square sm:aspect-video flex-1 group">
        <img
          src={current.path}
          alt={current.title || 'Galeria'}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />

        {current.title && (
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-linear-to-t from-black/80 via-black/40 to-transparent">
            <p className="text-[10px] uppercase tracking-wider text-gray-300 mb-0.5 opacity-80">
              Tytuł
            </p>
            <h3 className="text-sm md:text-base font-semibold text-white line-clamp-2 leading-tight">
              {current.title}
            </h3>
          </div>
        )}
      </div>

      <div className="flex gap-2 px-1">
        {gallery.map((_, idx) => (
          <div
            key={idx}
            className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
              idx === displayIndex
                ? 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.4)]'
                : 'bg-gray-700'
            }`}
          />
        ))}
      </div>
    </section>
  )
}
