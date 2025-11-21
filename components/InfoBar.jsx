'use client'

import { useState, useEffect } from 'react'

export default function InfoBar() {
  const [date, setDate] = useState(() => new Date())

  const luckyNumber = 31

  useEffect(() => {
    const interval = setInterval(() => {
      setDate(new Date())
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  return (
    <section className="w-full bg-linear-to-r from-gray-900 via-black to-gray-900 border-t-4 border-[#ffc020] text-white flex items-center justify-between px-12 py-5 shadow-2xl">
      <div className="flex flex-col items-start tracking-widest">
        <div className="text-sm uppercase tracking-wider text-gray-400 mb-1">
          Dzisiejsza data
        </div>
        <div className="flex items-end gap-3">
          <div className="text-4xl font-bold">
            {date.getDate().toString().padStart(2, '0')}.
            {(date.getMonth() + 1).toString().padStart(2, '0')}.{date.getFullYear()}
          </div>

          <p className="text-base text-gray-400 capitalize">
            {date.toLocaleDateString('pl-PL', { weekday: 'long' })}
          </p>
        </div>
      </div>

      <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center">
        <div className="text-sm uppercase tracking-wider text-gray-400 mb-1">Godzina</div>
        <div className="text-5xl font-bold tabular-nums">
          {date.getHours().toString().padStart(2, '0')}:
          {date.getMinutes().toString().padStart(2, '0')}:
          {date.getSeconds().toString().padStart(2, '0')}
        </div>
      </div>

      <div className="ml-auto flex flex-col items-end">
        <div className="text-sm uppercase tracking-wider text-gray-400 mb-1">
          Szczęśliwy numerek
        </div>
        <div className="text-5xl font-bold">
          <span className="text-[#ffc020]">{luckyNumber}</span>
        </div>
      </div>
    </section>
  )
}
