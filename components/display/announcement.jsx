'use client'

import { Megaphone } from 'lucide-react'
import { Spinner } from '@/components/ui/spinner'
import { fetcher } from '@/lib/helpers'
import { useTvCarousel } from '@/hooks/useTvCarousel'
import useSWR from 'swr'

export default function Announcements() {
  const { data, isLoading } = useSWR('/api/announcement', fetcher, {
    refreshInterval: 15000,
    revalidateOnFocus: true,
  })
  const announcements = data || []

  const { currentIndex: displayIndex, fade } = useTvCarousel(announcements.length, 8000, 350)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Spinner className="size-8 text-amber-500" />
      </div>
    )
  }

  if (announcements.length === 0) return null

  const current = announcements[displayIndex]
  const nextIndex = (displayIndex + 1) % announcements.length
  const nextAnnouncement = announcements[nextIndex]

  return (
    <section className="p-2 md:p-3 flex flex-col gap-3 h-full w-full max-w-lg mx-auto">
      <div className="flex items-center justify-between bg-linear-to-r from-[#ffc020] via-amber-500 to-orange-500 rounded-xl p-3.5 shadow-lg border-l-4 border-yellow-200 text-gray-950">
        <h2 className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
          <Megaphone className="size-5 text-gray-950" />
          <span>Ogłoszenia</span>
        </h2>
        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-black/15 text-gray-950">
          {displayIndex + 1} / {announcements.length}
        </span>
      </div>

      <div
        className={`bg-linear-to-br from-gray-800/90 to-gray-900/95 backdrop-blur-md rounded-xl p-6 flex-1 border-2 border-[#ffc020]/80 shadow-2xl shadow-[#ffc020]/15 overflow-hidden flex flex-col justify-between transition-opacity duration-350 ${
          fade ? 'opacity-100' : 'opacity-20'
        }`}
      >
        <div className="space-y-4 flex-1 flex flex-col">
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-wider font-medium mb-1">
              Tytuł ogłoszenia
            </p>
            <h3 className="text-2xl font-extrabold text-[#ffc020] drop-shadow-md line-clamp-2">
              {current?.title}
            </h3>
          </div>

          <div className="pt-3 border-t border-gray-700/60 flex-1 flex flex-col">
            <p className="text-gray-400 text-xs uppercase tracking-wider font-medium mb-2">
              Treść
            </p>
            <p className="text-lg text-gray-100 flex-1 overflow-y-auto leading-relaxed whitespace-pre-line">
              {current?.content}
            </p>
          </div>
        </div>

        {current?.createdAt && (
          <div className="pt-3 text-[11px] text-gray-400 text-right border-t border-gray-700/40 mt-3">
            Opublikowano: {current.createdAt}
          </div>
        )}
      </div>

      {announcements.length > 1 && (
        <div className="bg-gray-900/80 rounded-xl p-2.5 px-3 border border-gray-700/60 backdrop-blur-xs flex items-center justify-between text-xs">
          <span className="text-gray-400 font-medium">Następnie:</span>
          <span className="text-gray-200 font-medium truncate ml-2">
            <strong className="text-[#ffc020]">{nextAnnouncement?.title}</strong>
          </span>
        </div>
      )}

      {announcements.length > 1 && (
        <div className="flex gap-1.5 mt-auto">
          {announcements.map((_, idx) => (
            <div
              key={idx}
              className={`h-1 flex-1 rounded-full transition-all duration-500 ${
                idx === displayIndex
                  ? 'bg-linear-to-r from-[#ffc020] to-amber-400 shadow-sm shadow-[#ffc020]'
                  : 'bg-gray-800'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  )
}
