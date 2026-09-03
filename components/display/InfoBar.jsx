'use client'

import { useState, useEffect } from 'react'

export default function InfoBar({ luckyNumber }) {
  const [date, setDate] = useState(() => new Date())

  useEffect(() => {
    const interval = setInterval(() => {
      setDate(new Date())
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  return (
    <section className="w-full bg-linear-to-r from-gray-950 via-gray-900 to-gray-950 border-t-4 border-[#ffc020] text-white flex items-center justify-between px-6 sm:px-12 py-3.5 shadow-2xl relative">
      <div className="flex flex-col items-start tracking-wider">
        <div className="text-[11px] uppercase tracking-widest text-gray-400 mb-0.5 font-semibold">
          Dzisiejsza data
        </div>
        <div className="flex items-baseline gap-2.5">
          <div className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {date.getDate().toString().padStart(2, '0')}.
            {(date.getMonth() + 1).toString().padStart(2, '0')}.{date.getFullYear()}
          </div>

          <p className="text-sm sm:text-base text-amber-400/90 font-medium capitalize">
            {date.toLocaleDateString('pl-PL', { weekday: 'long' })}
          </p>
        </div>
      </div>

      <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center">
        <div className="text-[11px] uppercase tracking-widest text-gray-400 mb-0.5 font-semibold">
          Czas
        </div>
        <div className="text-3xl sm:text-5xl font-black tabular-nums tracking-wider text-white drop-shadow-md">
          {date.getHours().toString().padStart(2, '0')}:
          {date.getMinutes().toString().padStart(2, '0')}:
          {date.getSeconds().toString().padStart(2, '0')}
        </div>
      </div>

      <div className="ml-auto flex flex-col items-end">
        <div className="text-[11px] uppercase tracking-widest text-gray-400 mb-0.5 font-semibold">
          Szczęśliwy numerek
        </div>
        <div className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          <span className="text-[#ffc020] drop-shadow-[0_0_15px_rgba(255,192,32,0.4)]">
            {luckyNumber !== undefined && luckyNumber !== null ? luckyNumber : '—'}
          </span>
        </div>
      </div>
    </section>
  )
}
