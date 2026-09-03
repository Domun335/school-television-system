'use client'

import { fetcher } from '@/lib/helpers'
import useSWR from 'swr'
import { Sparkles } from 'lucide-react'

export default function NewsTicker() {
  const { data } = useSWR('/api/news', fetcher, {
    refreshInterval: 15000,
    revalidateOnFocus: true,
  })

  const items = data && data.length > 0
    ? data
    : [
        { id: 'def-1', title: 'System Telewizji Szkolnej', content: 'Witamy uczniów, nauczycieli i gości!' },
        { id: 'def-2', title: 'Informacja', content: 'Bieżące ogłoszenia i zastępstwa są aktualizowane na bieżąco.' },
        { id: 'def-3', title: 'Życzymy owocnego dnia', content: 'Powodzenia na lekcjach!' },
      ]

  return (
    <div className="bg-linear-to-r from-gray-950 via-gray-900 to-gray-950 border-y border-amber-500/30 py-2.5 overflow-hidden flex items-center shadow-lg relative">
      <div className="shrink-0 z-20 px-3 py-1 ml-2 mr-3 bg-amber-500 text-gray-950 font-extrabold text-xs uppercase tracking-wider rounded-md flex items-center gap-1.5 shadow-md">
        <Sparkles className="size-3.5" />
        <span>Wiadomości</span>
      </div>

      <div className="overflow-hidden flex-1 relative">
        <div
          className="flex animate-scroll-infinite"
          style={{ '--ticker-duration': `${Math.max(120, items.length * 40)}s` }}
        >
          {items.map((item, idx) => (
            <div
              key={`first-${item.id}-${idx}`}
              className="inline-flex items-center gap-2 text-gray-200 whitespace-nowrap px-6 text-base"
            >
              <span className="font-bold text-amber-400">{item.title}:</span>
              <span className="font-medium text-gray-300">{item.content}</span>
              <span className="text-amber-500/60 ml-2">•</span>
            </div>
          ))}

          {items.map((item, idx) => (
            <div
              key={`second-${item.id}-${idx}`}
              className="inline-flex items-center gap-2 text-gray-200 whitespace-nowrap px-6 text-base"
            >
              <span className="font-bold text-amber-400">{item.title}:</span>
              <span className="font-medium text-gray-300">{item.content}</span>
              <span className="text-amber-500/60 ml-2">•</span>
            </div>
          ))}

          {items.map((item, idx) => (
            <div
              key={`third-${item.id}-${idx}`}
              className="inline-flex items-center gap-2 text-gray-200 whitespace-nowrap px-6 text-base"
            >
              <span className="font-bold text-amber-400">{item.title}:</span>
              <span className="font-medium text-gray-300">{item.content}</span>
              <span className="text-amber-500/60 ml-2">•</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
