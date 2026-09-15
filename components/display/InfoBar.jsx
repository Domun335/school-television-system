'use client'

import { useState, useEffect } from 'react'
import {
  Sun,
  CloudSun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudDrizzle,
  CalendarClock,
  Wind,
  Droplets,
} from 'lucide-react'

function WeatherIcon({ icon, className = 'size-5' }) {
  switch (icon) {
    case 'Sun':
      return <Sun className={`${className} text-amber-400`} />
    case 'CloudSun':
      return <CloudSun className={`${className} text-amber-300`} />
    case 'Cloud':
      return <Cloud className={`${className} text-sky-200`} />
    case 'CloudRain':
      return <CloudRain className={`${className} text-blue-400`} />
    case 'CloudSnow':
      return <CloudSnow className={`${className} text-indigo-200`} />
    case 'CloudLightning':
      return <CloudLightning className={`${className} text-yellow-400`} />
    case 'CloudDrizzle':
      return <CloudDrizzle className={`${className} text-sky-300`} />
    default:
      return <CloudSun className={`${className} text-amber-300`} />
  }
}

function calculateCountdown(targetDateStr, autoHide = false, hideAfterDays = 1) {
  if (!targetDateStr) return null
  const parts = targetDateStr.split('-').map(Number)
  if (parts.length !== 3 || parts.some(isNaN)) return null
  const [y, m, d] = parts

  const targetStart = new Date(y, m - 1, d, 0, 0, 0)
  const targetEnd = new Date(y, m - 1, d, 23, 59, 59, 999)
  const now = new Date()

  // Jeśli włączone jest automatyczne ukrywanie, sprawdź czy minął termin wygaszenia
  if (autoHide) {
    const daysAllowed = Math.max(0, Number(hideAfterDays ?? 1))
    const expiration = new Date(y, m - 1, d + daysAllowed, 23, 59, 59, 999)
    if (now.getTime() > expiration.getTime()) {
      return null
    }
  }

  if (now.getTime() >= targetStart.getTime()) {
    if (now.getTime() <= targetEnd.getTime()) {
      return { label: 'To już dzisiaj!', isToday: true }
    }
    return { label: 'To już dzisiaj!', isToday: true }
  }

  const diffMs = targetStart.getTime() - now.getTime()
  if (diffMs <= 0) {
    return { label: 'To już dzisiaj!', isToday: true }
  }

  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))

  if (days === 0) {
    return { label: `${hours} godz.`, days, hours }
  }
  if (days < 3) {
    return { label: `${days} dni, ${hours} godz.`, days, hours }
  }
  return { label: `${days} dni`, days }
}

export default function InfoBar({ luckyNumber, weather, showWeather = true, countdown }) {
  const [date, setDate] = useState(() => new Date())

  useEffect(() => {
    const interval = setInterval(() => {
      setDate(new Date())
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  const countdownData =
    countdown?.active && countdown?.date
      ? calculateCountdown(countdown.date, countdown.autoHide, countdown.hideAfterDays)
      : null

  return (
    <section className="w-full bg-linear-to-r from-gray-950 via-gray-900 to-gray-950 border-t-4 border-brand text-white flex items-center justify-between px-6 sm:px-12 py-3.5 shadow-2xl relative select-none">
      <div className="flex items-center gap-6">
        <div className="flex flex-col items-start tracking-wider">
          <div className="text-[11px] uppercase tracking-widest text-gray-400 mb-0.5 font-semibold">
            Dzisiejsza data
          </div>
          <div className="flex items-baseline gap-2.5">
            <div className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              {date.getDate().toString().padStart(2, '0')}.
              {(date.getMonth() + 1).toString().padStart(2, '0')}.{date.getFullYear()}
            </div>
            <p className="text-sm sm:text-base text-brand-light/90 font-medium capitalize">
              {date.toLocaleDateString('pl-PL', { weekday: 'long' })}
            </p>
          </div>
        </div>

        {showWeather && weather && (
          <div className="hidden md:flex items-center gap-3 pl-6 border-l border-gray-800 animate-in fade-in duration-300">
            <div className="p-2 rounded-xl bg-brand/10 border border-brand/25 text-brand shrink-0">
              <WeatherIcon icon={weather.icon} className="size-5" />
            </div>
            <div className="flex flex-col items-start leading-tight">
              <span className="text-xs sm:text-sm font-bold text-brand uppercase tracking-wider truncate max-w-[220px] drop-shadow-xs">
                {weather.city}
                {weather.conditionLabel ? ` • ${weather.conditionLabel}` : ''}
              </span>
              <span className="text-xl sm:text-2xl font-black tracking-tight text-white drop-shadow-md mt-0.5">
                {weather.temperature > 0 ? `+${weather.temperature}` : weather.temperature}°C
              </span>
            </div>
          </div>
        )}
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

      <div className="ml-auto flex items-center gap-6">
        {countdownData ? (
          <div className="hidden md:flex items-center gap-3 pr-6 border-r border-gray-800 animate-in fade-in duration-300">
            <div className="p-2 rounded-xl bg-brand/10 border border-brand/25 text-brand shrink-0">
              <CalendarClock className="size-5 text-brand" />
            </div>
            <div className="flex flex-col items-start leading-tight">
              <span className="text-xs sm:text-sm font-bold text-brand uppercase tracking-wider truncate max-w-[220px] drop-shadow-xs">
                {countdown?.title || 'Odliczanie'}
              </span>
              <span className="text-xl sm:text-2xl font-black tracking-tight text-white drop-shadow-md mt-0.5">
                {countdownData.label}
              </span>
            </div>
          </div>
        ) : showWeather && weather ? (
          <div className="hidden md:flex items-center gap-3 pr-6 border-r border-gray-800 animate-in fade-in duration-300">
            <div className="p-2 rounded-xl bg-brand/10 border border-brand/25 text-brand shrink-0">
              <Wind className="size-5 text-brand" />
            </div>
            <div className="flex flex-col items-start leading-tight">
              <span className="text-xs sm:text-sm font-bold text-brand uppercase tracking-wider truncate max-w-[240px] drop-shadow-xs">
                Wiatr i Wilgotność
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-white drop-shadow-md">
                  {weather.windSpeed ?? 0}{' '}
                  <span className="text-xs font-semibold text-gray-400">km/h</span>
                </span>
                <span className="text-xs text-gray-600 font-bold">•</span>
                <span className="text-xl sm:text-2xl font-black tracking-tight text-white drop-shadow-md flex items-center gap-1">
                  <Droplets className="size-3.5 text-sky-400 inline" />
                  {weather.humidity ?? 0}
                  <span className="text-xs font-semibold text-gray-400">%</span>
                </span>
              </div>
            </div>
          </div>
        ) : null}

        <div className="flex flex-col items-end">
          <div className="text-[11px] uppercase tracking-widest text-gray-400 mb-0.5 font-semibold">
            Szczęśliwy numerek
          </div>
          <div className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            <span className="text-brand drop-shadow-[0_0_15px_rgba(var(--accent-brand-glow),0.4)]">
              {luckyNumber !== undefined && luckyNumber !== null && luckyNumber > 0
                ? luckyNumber
                : '—'}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
