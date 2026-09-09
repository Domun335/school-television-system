'use client'

import { NotebookText, Calendar, Clock, MapPin, UserCheck, Info } from 'lucide-react'
import { Spinner } from '@/components/ui/spinner'
import { fetcher } from '@/lib/helpers'
import { useTvCarousel } from '@/hooks/useTvCarousel'
import DisplaySectionHeader from '@/components/display/DisplaySectionHeader'
import CarouselProgress from '@/components/display/CarouselProgress'
import useSWR from 'swr'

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

  const { currentIndex: displayIndex, fade } = useTvCarousel(substitutions.length, 8000, 350)

  if (isLoading && substitutions.length === 0) {
    return (
      <div className="flex items-center justify-center p-8">
        <Spinner className="size-8 text-brand" />
      </div>
    )
  }

  if (substitutions.length === 0) return null

  const current = substitutions[displayIndex]
  const nextIndex = (displayIndex + 1) % substitutions.length
  const nextSub = substitutions[nextIndex]

  return (
    <section className="p-2 md:p-3 flex flex-col gap-3 h-full w-full max-w-lg mx-auto">
      <DisplaySectionHeader
        icon={NotebookText}
        title="Zastępstwa"
        current={displayIndex + 1}
        total={substitutions.length}
      />

      <div
        className={`bg-linear-to-br from-gray-800/90 to-gray-900/95 backdrop-blur-md rounded-xl p-5 flex-1 border-2 border-brand/80 shadow-2xl shadow-brand/15 flex flex-col justify-between transition-opacity duration-350 ${
          fade ? 'opacity-100' : 'opacity-20'
        }`}
      >
        <div className="space-y-3.5">
          <div className="flex items-start justify-between border-b border-gray-700/60 pb-3">
            <div>
              <p className="text-gray-400 text-[11px] uppercase tracking-wider font-medium">Klasa</p>
              <div className="flex items-center gap-2 mt-0.5">
                <p className="text-3xl font-extrabold text-brand drop-shadow-md">
                  {current?.className}
                </p>
                {current?.lessonNumber && (
                  <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-brand/20 text-brand border border-brand/40">
                    Lekcja {current.lessonNumber}
                  </span>
                )}
              </div>
            </div>
            {current?.date && (
              <div className="text-right">
                <p className="text-gray-400 text-[11px] uppercase tracking-wider font-medium flex items-center justify-end gap-1">
                  <Calendar className="size-3" /> Data
                </p>
                <p className="text-xs font-semibold text-gray-200 mt-0.5">{current.date}</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="text-gray-400 text-[11px] uppercase tracking-wider font-medium">Nauczyciel</p>
              <p className="text-base font-semibold text-gray-100 line-clamp-1">{current?.teacher}</p>
            </div>
            <div>
              <p className="text-gray-400 text-[11px] uppercase tracking-wider font-medium">Przedmiot</p>
              <p className="text-base font-semibold text-gray-100 line-clamp-1">{current?.subject}</p>
            </div>
          </div>

          {current?.replacement && (
            <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-2.5">
              <p className="text-emerald-400/90 text-[10px] uppercase tracking-wider font-bold flex items-center gap-1.5">
                <UserCheck className="size-3.5" /> Zastępowany przedmiot / Nauczyciel
              </p>
              <p className="text-base text-emerald-300 font-bold mt-0.5">
                {current.replacement}
              </p>
            </div>
          )}

          {current?.note && (
            <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 p-2 text-xs text-amber-200 flex items-start gap-1.5">
              <Info className="size-3.5 shrink-0 mt-0.5 text-amber-400" />
              <span className="font-medium">{current.note}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-700/60">
            {current?.room && (
              <div>
                <p className="text-gray-400 text-[11px] uppercase tracking-wider font-medium flex items-center gap-1">
                  <MapPin className="size-3 text-sky-400" /> Sala
                </p>
                <p className="text-lg font-bold text-sky-400">{current.room}</p>
              </div>
            )}
            <div>
              <p className="text-gray-400 text-[11px] uppercase tracking-wider font-medium flex items-center gap-1">
                <Clock className="size-3 text-brand-light" /> Godziny
              </p>
              <p className="text-sm font-semibold text-gray-200 mt-0.5">
                {current?.startTime} – {current?.endTime}
              </p>
            </div>
          </div>
        </div>
      </div>

      {substitutions.length > 1 && (
        <div className="bg-gray-900/80 rounded-xl p-2.5 px-3 border border-gray-700/60 backdrop-blur-xs flex items-center justify-between text-xs">
          <span className="text-gray-400 font-medium">Następnie:</span>
          <span className="text-gray-200 font-medium truncate ml-2">
            <strong className="text-brand">{nextSub?.className}</strong> — {nextSub?.teacher} ({nextSub?.subject})
          </span>
        </div>
      )}

      <CarouselProgress total={substitutions.length} current={displayIndex} />
    </section>
  )
}
