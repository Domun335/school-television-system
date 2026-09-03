'use client'

import { NotebookText, Calendar, Clock, MapPin, UserCheck } from 'lucide-react'
import { Spinner } from '@/components/ui/spinner'
import { fetcher } from '@/lib/helpers'
import { useTvCarousel } from '@/hooks/useTvCarousel'
import useSWR from 'swr'

export default function Substitutions() {
  const { data, isLoading } = useSWR('/api/substitution', fetcher, {
    refreshInterval: 15000,
    revalidateOnFocus: true,
  })
  const substitutions = data || []

  const { currentIndex: displayIndex, fade } = useTvCarousel(substitutions.length, 8000, 350)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Spinner className="size-8 text-amber-500" />
      </div>
    )
  }

  if (substitutions.length === 0) return null

  const current = substitutions[displayIndex]
  const nextIndex = (displayIndex + 1) % substitutions.length
  const nextSub = substitutions[nextIndex]

  return (
    <section className="p-2 md:p-3 flex flex-col gap-3 h-full w-full max-w-lg mx-auto">
      <div className="flex items-center justify-between bg-linear-to-r from-[#ffc020] via-amber-500 to-orange-500 rounded-xl p-3.5 shadow-lg border-l-4 border-yellow-200 text-gray-950">
        <h2 className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
          <NotebookText className="size-5 text-gray-950" />
          <span>Zastępstwa</span>
        </h2>
        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-black/15 text-gray-950">
          {displayIndex + 1} / {substitutions.length}
        </span>
      </div>

      <div
        className={`bg-linear-to-br from-gray-800/90 to-gray-900/95 backdrop-blur-md rounded-xl p-5 flex-1 border-2 border-[#ffc020]/80 shadow-2xl shadow-[#ffc020]/15 flex flex-col justify-between transition-opacity duration-350 ${
          fade ? 'opacity-100' : 'opacity-20'
        }`}
      >
        <div className="space-y-3.5">
          <div className="flex items-start justify-between border-b border-gray-700/60 pb-3">
            <div>
              <p className="text-gray-400 text-[11px] uppercase tracking-wider font-medium">Klasa</p>
              <p className="text-3xl font-extrabold text-[#ffc020] drop-shadow-md">
                {current?.className}
              </p>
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
                <Clock className="size-3 text-amber-400" /> Godziny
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
            <strong className="text-[#ffc020]">{nextSub?.className}</strong> — {nextSub?.teacher} ({nextSub?.subject})
          </span>
        </div>
      )}

      {substitutions.length > 1 && (
        <div className="flex gap-1.5 mt-auto">
          {substitutions.map((_, idx) => (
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
