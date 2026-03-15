'use client'

import { Megaphone } from 'lucide-react'

import { Spinner } from '@/components/ui/spinner'

import { useState, useEffect } from 'react'
import { fetcher } from '@/lib/helpers'
import useSWR from 'swr'

export default function Announcements() {
  const { data, isLoading } = useSWR('/api/announcement', fetcher)
  const announcements = data || []

  const [displayIndex, setDisplayIndex] = useState(0)

  useEffect(() => {
    if (announcements.length <= 1) return

    const interval = setInterval(() => {
      setDisplayIndex((prev) => (prev + 1) % announcements.length)
    }, 8000)

    return () => clearInterval(interval)
  }, [announcements.length])

  if (isLoading) return <Spinner />
  if (announcements.length === 0) return null

  const current = announcements[displayIndex]
  const nextIndex = (displayIndex + 1) % announcements.length
  const nextAnnouncement = announcements[nextIndex]

  return (
    <section className="p-4 flex flex-col gap-3 h-full min-w-110 max-w-md mx-auto">
      <div className="flex justify-between bg-linear-to-r from-[#ffc020] via-amber-500 to-orange-500 rounded-lg p-4 shadow-lg border-l-4 border-yellow-300">
        <h2 className="flex items-center gap-2 text-gray-900 text-2xl font-bold drop-shadow-sm">
          <Megaphone className="text-gray-900" /> Ogłoszenia
        </h2>
        <p className="text-gray-800 text-sm mt-1 font-medium">
          {displayIndex + 1} / {announcements.length}
        </p>
      </div>

      <div className="bg-linear-to-br from-gray-800 to-gray-900 rounded-lg p-6 flex-1 border-2 border-[#ffc020] shadow-[#ffc020]/20 shadow-2xl overflow-hidden">
        <div className="space-y-4 h-full flex flex-col">
          <div>
            <p className="text-gray-400 text-xs uppercase mb-1">Tytuł</p>
            <h3 className="text-2xl font-bold text-[#ffc020] drop-shadow-lg line-clamp-2">
              {current?.title}
            </h3>
          </div>

          <div className="pt-3 border-t border-gray-700/50 flex-1 flex flex-col">
            <p className="text-gray-400 text-xs uppercase mb-2">Treść</p>
            <p className="text-lg text-gray-100 flex-1 overflow-y-auto hyphens-auto max-w-prose leading-relaxed">
              {current?.content}
            </p>
          </div>
        </div>
      </div>

      {announcements.length > 1 && (
        <div className="bg-gray-900/80 rounded-lg p-3 border border-gray-700/70 backdrop-blur-sm">
          <p className="text-gray-500 text-xs uppercase tracking-widest mb-2">
            Następnie
          </p>
          <p className="text-sm text-gray-300 truncate line-clamp-1 max-w-full">
            <span className="font-bold text-[#ffc020]">{nextAnnouncement?.title}</span>
          </p>
        </div>
      )}

      <div className="flex gap-2 mt-auto">
        {announcements.map((_, idx) => (
          <div
            key={idx}
            className={`h-1.5 flex-1 rounded-full transition-all ${
              idx === displayIndex
                ? 'bg-linear-to-r from-[#ffc020] to-amber-400 shadow-lg shadow-[#ffc020]/50'
                : 'bg-gray-700'
            }`}
          />
        ))}
      </div>
    </section>
  )
}
