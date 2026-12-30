'use client'

import { fetcher } from '@/lib/helpers'
import useSWR from 'swr'
import { Megaphone } from 'lucide-react'

const DEFAULT_ITEMS = [
  {
    id: 'def-1',
    title: 'System Telewizji Szkolnej',
    content: 'Witamy uczniów, nauczycieli i gości!',
  },
  {
    id: 'def-2',
    title: 'Informacja',
    content: 'Bieżące ogłoszenia i zastępstwa są aktualizowane na bieżąco.',
  },
  {
    id: 'def-3',
    title: 'Miłego dnia',
    content: 'Powodzenia na lekcjach!',
  },
]

export default function NewsTicker({ data: initialData }) {
  const shouldFetch = initialData === undefined
  const { data: swrData } = useSWR(shouldFetch ? '/api/news' : null, fetcher, {
    refreshInterval: 15000,
    revalidateOnFocus: true,
  })

  const rawData = initialData !== undefined ? initialData : swrData
  const items = rawData && rawData.length > 0 ? rawData : DEFAULT_ITEMS

  const totalChars = items.reduce(
    (sum, item) => sum + (item.title?.length || 0) + (item.content?.length || 0) + 6,
    0,
  )
  const durationSec = Math.max(24, Math.round(totalChars * 0.24))

  return (
    <div className="bg-[#0b0e15] border-t border-white/10 py-2.5 overflow-hidden flex items-center relative">
      <div className="shrink-0 z-10 px-3 py-1 ml-3 mr-2 bg-brand text-brand-text font-extrabold text-xs uppercase tracking-wider rounded-md flex items-center gap-1.5">
        <Megaphone className="size-3.5" />
        <span>Wiadomości</span>
      </div>

      <div className="overflow-hidden flex-1 relative ticker-mask">
        <div
          className="flex animate-scroll-infinite"
          style={{ '--ticker-duration': `${durationSec}s` }}
        >
          {['first', 'second', 'third'].map((copyKey) =>
            items.map((item, idx) => (
              <div
                key={`${copyKey}-${item.id}-${idx}`}
                className="inline-flex items-center gap-2 text-zinc-200 whitespace-nowrap px-7 text-base xl:text-lg"
              >
                <span className="font-bold text-brand">{item.title}:</span>
                <span className="font-medium text-zinc-200">{item.content}</span>
                <span className="text-zinc-600 ml-3">•</span>
              </div>
            )),
          )}
        </div>
      </div>
    </div>
  )
}
