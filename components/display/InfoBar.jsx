'use client'

import { useState, useEffect } from 'react'
import {
  Sun,
  CloudSun,
  Cloud,
  CloudFog,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudDrizzle,
  CalendarClock,
  Wind,
  Droplets,
  Bell,
} from 'lucide-react'

function WeatherIcon({ icon, className = 'size-5' }) {
  switch (icon) {
    case 'Sun':
      return <Sun className={`${className} text-amber-400`} />
    case 'CloudSun':
      return <CloudSun className={`${className} text-amber-300`} />
    case 'Cloud':
      return <Cloud className={`${className} text-sky-200`} />
    case 'CloudFog':
      return <CloudFog className={`${className} text-slate-300`} />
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

function parseTimeToSeconds(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return null
  const [h, m] = timeStr.split(':').map(Number)
  if (Number.isNaN(h) || Number.isNaN(m)) return null
  return h * 3600 + m * 60
}

function formatRemaining(seconds) {
  if (seconds <= 60) return '< 1 min'
  return `${Math.ceil(seconds / 60)} min`
}

function getBellStatus(now, lessons) {
  if (!Array.isArray(lessons) || lessons.length === 0) return null
  const day = now.getDay()
  if (day < 1 || day > 5) return null

  const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()

  const normalized = lessons
    .map((l) => ({
      lesson: l.lesson,
      startSec: parseTimeToSeconds(l.startTime),
      endSec: parseTimeToSeconds(l.endTime),
    }))
    .filter((l) => l.startSec !== null && l.endSec !== null)
    .sort((a, b) => a.startSec - b.startSec)

  if (normalized.length === 0) return null

  const first = normalized[0]
  if (nowSec >= first.startSec - 3600 && nowSec < first.startSec) {
    return {
      kind: 'before',
      label: `Lekcja ${first.lesson} za ${formatRemaining(first.startSec - nowSec)}`,
    }
  }

  for (let i = 0; i < normalized.length; i++) {
    const current = normalized[i]
    if (nowSec >= current.startSec && nowSec < current.endSec) {
      return {
        kind: 'lesson',
        label: `Lekcja ${current.lesson} · do dzwonka ${formatRemaining(current.endSec - nowSec)}`,
      }
    }

    const next = normalized[i + 1]
    if (next && nowSec >= current.endSec && nowSec < next.startSec) {
      return {
        kind: 'break',
        label: `Przerwa · lekcja ${next.lesson} za ${formatRemaining(next.startSec - nowSec)}`,
      }
    }
  }

  return null
}

function calculateCountdown(targetDateStr, autoHide = false, hideAfterDays = 1) {
  if (!targetDateStr) return null
  const parts = targetDateStr.split('-').map(Number)
  if (parts.length !== 3 || parts.some(isNaN)) return null
  const [y, m, d] = parts

  const targetStart = new Date(y, m - 1, d, 0, 0, 0)
  const targetEnd = new Date(y, m - 1, d, 23, 59, 59, 999)
  const now = new Date()

  // Check if auto-hide expiration has passed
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
    return { label: 'Wydarzenie minęło', isPast: true }
  }

  const diffMs = targetStart.getTime() - now.getTime()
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

export default function InfoBar({
  luckyNumber,
  weather,
  showWeather = true,
  countdown,
  lessonSchedule = [],
  showBellCountdown = true,
}) {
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

  const bellStatus = showBellCountdown ? getBellStatus(date, lessonSchedule) : null

  return (
    <section className="w-full bg-[#0d1018] border-t-2 border-brand/80 text-white grid grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 xl:px-10 py-3 select-none">
      <div className="justify-self-start flex items-center gap-5 min-w-0">
        <div className="flex flex-col items-start min-w-0">
          <span className="text-[10px] uppercase tracking-widest text-zinc-400 font-semibold">
            Dzisiaj
          </span>
          <div className="flex items-baseline gap-2.5 min-w-0">
            <span className="font-mono tabular-nums text-2xl xl:text-3xl font-extrabold tracking-tight text-white whitespace-nowrap">
              {date.getDate().toString().padStart(2, '0')}.
              {(date.getMonth() + 1).toString().padStart(2, '0')}.{date.getFullYear()}
            </span>
            <span className="text-sm xl:text-base text-zinc-300 font-medium capitalize truncate hidden lg:inline">
              {date.toLocaleDateString('pl-PL', { weekday: 'long' })}
            </span>
          </div>
        </div>

        {showWeather && weather && (
          <div className="hidden md:flex items-center gap-3 pl-5 border-l border-white/10 min-w-0">
            <div className="size-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
              <WeatherIcon icon={weather.icon} className="size-5" />
            </div>
            <div className="flex flex-col items-start leading-tight min-w-0">
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider truncate max-w-[200px]">
                {weather.city}
                {weather.conditionLabel ? ` · ${weather.conditionLabel}` : ''}
              </span>
              <span className="font-mono tabular-nums text-xl xl:text-2xl font-extrabold text-white">
                {weather.temperature > 0 ? `+${weather.temperature}` : weather.temperature}°C
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="justify-self-center flex flex-col items-center px-2">
        <span className="text-[10px] uppercase tracking-widest text-zinc-400 font-semibold">
          Czas
        </span>
        <span className="font-mono tabular-nums text-3xl sm:text-4xl xl:text-5xl font-extrabold tracking-tight text-white leading-none mt-0.5">
          {date.getHours().toString().padStart(2, '0')}:
          {date.getMinutes().toString().padStart(2, '0')}:
          {date.getSeconds().toString().padStart(2, '0')}
        </span>
        {bellStatus && (
          <span className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-xs xl:text-sm font-medium text-zinc-100 whitespace-nowrap">
            <Bell
              className={`size-3 shrink-0 ${
                bellStatus.kind === 'break' ? 'text-emerald-400' : 'text-brand'
              }`}
            />
            <span className="tabular-nums">{bellStatus.label}</span>
          </span>
        )}
      </div>

      <div className="justify-self-end flex items-center gap-5 min-w-0">
        {countdownData ? (
          <div className="hidden md:flex items-center gap-3 pr-5 border-r border-white/10 min-w-0">
            <div className="size-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
              <CalendarClock className="size-5 text-brand" />
            </div>
            <div className="flex flex-col items-start leading-tight min-w-0">
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider truncate max-w-[200px]">
                {countdown?.title || 'Odliczanie'}
              </span>
              <span className="text-lg xl:text-2xl font-extrabold text-white truncate max-w-[220px]">
                {countdownData.label}
              </span>
            </div>
          </div>
        ) : showWeather && weather ? (
          <div className="hidden md:flex items-center gap-3 pr-5 border-r border-white/10 min-w-0">
            <div className="size-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
              <Wind className="size-5 text-brand" />
            </div>
            <div className="flex flex-col items-start leading-tight">
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                Wiatr i wilgotność
              </span>
              <div className="flex items-baseline gap-2">
                <span className="font-mono tabular-nums text-lg xl:text-xl font-bold text-white">
                  {weather.windSpeed ?? 0}{' '}
                  <span className="text-xs font-medium text-zinc-400">km/h</span>
                </span>
                <span className="text-zinc-600">·</span>
                <span className="font-mono tabular-nums text-lg xl:text-xl font-bold text-white flex items-center gap-1">
                  <Droplets className="size-3.5 text-sky-400" />
                  {weather.humidity ?? 0}
                  <span className="text-xs font-medium text-zinc-400">%</span>
                </span>
              </div>
            </div>
          </div>
        ) : null}

        <div className="flex flex-col items-end shrink-0">
          <span className="text-[10px] uppercase tracking-widest text-zinc-400 font-semibold whitespace-nowrap">
            Szczęśliwy numerek
          </span>
          <span className="font-mono tabular-nums text-3xl sm:text-4xl xl:text-5xl font-black tracking-tight text-brand leading-none mt-0.5">
            {luckyNumber !== undefined && luckyNumber !== null && luckyNumber > 0
              ? luckyNumber
              : '—'}
          </span>
        </div>
      </div>
    </section>
  )
}
