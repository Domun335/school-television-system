'use client'

import { NotebookText, Calendar, MapPin, UserCheck, Info } from 'lucide-react'
import { Spinner } from '@/components/ui/spinner'
import { fetcher } from '@/lib/helpers'
import { toDateInputValue } from '@/lib/formatDate'
import { useTvCarousel } from '@/hooks/useTvCarousel'
import DisplaySectionHeader from '@/components/display/DisplaySectionHeader'
import CarouselProgress from '@/components/display/CarouselProgress'
import useSWR from 'swr'

const ITEMS_PER_PAGE = 3

export default function Substitutions({ data: initialData, isLoading: initialLoading }) {
  const shouldFetch = initialData === undefined
  const { data: swrData, isLoading: swrLoading } = useSWR(
    shouldFetch ? '/api/substitution' : null,
    fetcher,
    {
      refreshInterval: 15000,
      revalidateOnFocus: true,
    },
  )

  const substitutions = initialData !== undefined ? initialData : swrData || []
  const isLoading = initialLoading !== undefined ? initialLoading : swrLoading

  const totalPages = Math.ceil(substitutions.length / ITEMS_PER_PAGE)
  const { currentIndex: pageIndex, fade } = useTvCarousel(totalPages, 10000, 300)

  if (isLoading && substitutions.length === 0) {
    return (
      <div className="flex items-center justify-center p-8">
        <Spinner className="size-8 text-brand" />
      </div>
    )
  }

  if (substitutions.length === 0) return null

  const todayStr = toDateInputValue()
  const visibleItems = substitutions.slice(
    pageIndex * ITEMS_PER_PAGE,
    (pageIndex + 1) * ITEMS_PER_PAGE,
  )

  return (
    <section className="p-1.5 flex flex-col gap-3 h-full w-full">
      <DisplaySectionHeader
        icon={NotebookText}
        title="Zastępstwa"
        current={pageIndex + 1}
        total={totalPages}
      />

      <div
        className={`flex-1 flex flex-col gap-3 min-h-0 overflow-hidden transition-opacity duration-300 ${
          fade ? 'opacity-100' : 'opacity-15'
        }`}
      >
        {visibleItems.map((item) => {
          const isFutureDate = Boolean(item.date && item.date !== todayStr)
          return (
            <article
              key={item.id}
              className="bg-[#121621] border border-white/10 rounded-xl p-4 flex flex-col gap-2.5 justify-center"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="px-2.5 py-1 rounded-lg bg-brand text-brand-text text-lg xl:text-xl font-extrabold leading-none shrink-0">
                    {item.className}
                  </span>
                  <div className="flex flex-col leading-tight min-w-0">
                    <span className="text-sm xl:text-base font-semibold text-white">
                      {item.lessonNumber ? `Lekcja ${item.lessonNumber}` : 'Zastępstwo'}
                    </span>
                    <span className="font-mono tabular-nums text-xs xl:text-sm text-zinc-400">
                      {item.startTime}–{item.endTime}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {isFutureDate && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/10 text-zinc-200 font-mono text-xs font-medium">
                      <Calendar className="size-3" />
                      {item.date.slice(5)}
                    </span>
                  )}
                  {item.room && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-300 border border-sky-500/30 font-mono text-xs xl:text-sm font-bold">
                      <MapPin className="size-3.5" />
                      {item.room}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-1 border-t border-white/10 pt-2">
                <p className="text-xs xl:text-sm text-zinc-400 truncate">
                  {item.subject} · {item.teacher}
                </p>
                {item.replacement && (
                  <p className="text-base xl:text-lg font-bold text-white flex items-center gap-1.5 leading-snug">
                    <UserCheck className="size-4 text-emerald-400 shrink-0" />
                    <span className="truncate">{item.replacement}</span>
                  </p>
                )}
              </div>

              {item.note && (
                <div className="rounded-lg bg-amber-500/10 border border-amber-500/25 px-2.5 py-1.5 text-xs xl:text-sm text-amber-200 flex items-start gap-1.5">
                  <Info className="size-3.5 shrink-0 mt-0.5 text-amber-400" />
                  <span className="line-clamp-2">{item.note}</span>
                </div>
              )}
            </article>
          )
        })}
      </div>

      <CarouselProgress total={totalPages} current={pageIndex} />
    </section>
  )
}
