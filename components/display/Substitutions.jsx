'use client'

import { NotebookText } from 'lucide-react'

import { Spinner } from '@/components/ui/spinner'

import { useState, useEffect } from 'react'
import { fetcher } from '@/lib/helpers'
import useSWR from 'swr'

export default function Substitutions() {
  const { data, isLoading } = useSWR('/api/substitution', fetcher)
  const substitutions = data || []

  const [displayIndex, setDisplayIndex] = useState(0)

  useEffect(() => {
    if (substitutions.length <= 1) return

    const interval = setInterval(() => {
      setDisplayIndex((prev) => (prev + 1) % substitutions.length)
    }, 8000)

    return () => clearInterval(interval)
  }, [substitutions.length])

  if (isLoading) return <Spinner />
  if (substitutions.length === 0) return null

  const current = substitutions[displayIndex]
  const nextIndex = (displayIndex + 1) % substitutions.length
  const nextSub = substitutions[nextIndex]

  return (
    <section className="p-4 flex flex-col gap-3 h-full min-w-110">
      <div className="flex justify-between bg-linear-to-r from-[#ffc020] via-amber-500 to-orange-500 rounded-lg p-4 shadow-lg border-l-4 border-yellow-300">
        <h2 className="flex items-center gap-2 text-gray-900 text-2xl font-bold drop-shadow-sm">
          <NotebookText className="text-gray-900" /> Zastępstwa
        </h2>
        <p className="text-gray-800 text-sm mt-1 font-medium">
          {displayIndex + 1} / {substitutions.length}
        </p>
      </div>

      <div className="bg-linear-to-br from-gray-800 to-gray-900 rounded-lg p-6 flex-1 border-2 border-[#ffc020] shadow-[#ffc020]/20 shadow-2xl">
        <div className="space-y-3">
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-widest">Klasa</p>
            <p className="text-3xl font-bold text-[#ffc020] drop-shadow-lg">
              {current?.className}
            </p>
          </div>

          <div>
            <p className="text-gray-400 text-xs uppercase tracking-widest">Nauczyciel</p>
            <p className="text-lg text-gray-100">{current?.teacher}</p>
          </div>

          <div>
            <p className="text-gray-400 text-xs uppercase tracking-widest">Przedmiot</p>
            <p className="text-lg text-gray-100">{current?.subject}</p>
          </div>

          {current?.replacement && (
            <div>
              <p className="text-gray-400 text-xs uppercase tracking-widest">
                Zastępowany przedmiot
              </p>
              <p className="text-lg text-emerald-400 font-semibold">
                {current.replacement}
              </p>
            </div>
          )}

          {current?.room && (
            <div>
              <p className="text-gray-400 text-xs uppercase tracking-widest">Sala</p>
              <p className="text-lg text-sky-400">{current.room}</p>
            </div>
          )}

          <div className="pt-3 border-t border-gray-700/50">
            <p className="text-gray-400 text-xs uppercase tracking-widest">Godziny</p>
            <p className="text-sm text-gray-300">
              {current?.startTime} - {current?.endTime}
            </p>
          </div>
        </div>
      </div>

      {substitutions.length > 1 && (
        <div className="bg-gray-900/80 rounded-lg p-3 border border-gray-700/70 backdrop-blur-sm">
          <p className="text-gray-500 text-xs uppercase tracking-widest mb-2">
            Następnie
          </p>
          <p className="text-sm text-gray-300">
            <span className="font-bold text-[#ffc020]">{nextSub?.class}</span> -{' '}
            {nextSub?.teacher}
          </p>
        </div>
      )}

      <div className="flex gap-2 mt-auto">
        {substitutions.map((_, idx) => (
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
