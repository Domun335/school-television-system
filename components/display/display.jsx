'use client'

import Substitutions from '@/components/display/Substitutions'
import Announcements from '@/components/display/announcement'
import Presentation from '@/components/display/Presentation'
import NewsTicker from '@/components/display/NewsTicker'
import ImageView from '@/components/display/ImageView'
import Gallery from '@/components/display/Gallery'
import Iframe from '@/components/display/Iframe'
import Video from '@/components/display/Video'
import { fetcher } from '@/lib/helpers'
import useSWR from 'swr'
import { useState, useEffect, useRef, useCallback } from 'react'
import { AlertTriangle, Maximize, Minimize, Tv } from 'lucide-react'

import dynamic from 'next/dynamic'
const InfoBar = dynamic(() => import('@/components/display/InfoBar'), { ssr: false })

function checkIsNightMode(now, nightMode, urgentActive) {
  if (!nightMode?.enabled || urgentActive) return false
  const day = now.getDay()
  if (nightMode.weekends && (day === 0 || day === 6)) {
    return true
  }
  const currentHHMM = `${now.getHours().toString().padStart(2, '0')}:${now
    .getMinutes()
    .toString()
    .padStart(2, '0')}`
  const start = nightMode.startTime || '07:00'
  const end = nightMode.endTime || '17:00'
  if (start <= end) {
    return currentHHMM < start || currentHHMM >= end
  }
  return currentHHMM < start && currentHHMM >= end
}

export default function Display() {
  const { data, isLoading } = useSWR('/api/tv', fetcher, {
    refreshInterval: 10000,
    revalidateOnFocus: true,
  })

  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showControls, setShowControls] = useState(false)
  const [now, setNow] = useState(() => new Date())
  const timeoutRef = useRef(null)

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date())
    }, 30000)
    return () => clearInterval(timer)
  }, [])

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {})
    } else {
      document.exitFullscreen().catch(() => {})
    }
  }

  const resetInactivityTimer = useCallback(() => {
    setShowControls(true)
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    timeoutRef.current = setTimeout(() => {
      setShowControls(false)
    }, 5000)
  }, [])

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }

    const handleKeyDown = (e) => {
      if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen()
      }
    }

    const handleMouseMove = () => {
      resetInactivityTimer()
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('touchstart', handleMouseMove, { passive: true })

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('touchstart', handleMouseMove)
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [resetInactivityTimer])

  const displayConfig = data?.display || {}

  const renderAdditionalContent = (type) => {
    switch (type) {
      case 'announcement':
        return <Announcements data={data?.announcements} isLoading={isLoading} />
      case 'substitutions':
        return <Substitutions data={data?.substitutions} isLoading={isLoading} />
      case 'gallery':
        return <Gallery data={data?.gallery} isLoading={isLoading} />
      case 'iframe':
        return <Iframe data={data?.iframe} isLoading={isLoading} />
      case 'none':
      default:
        return null
    }
  }

  const renderCenterContent = (type) => {
    switch (type) {
      case 'presentation':
        return <Presentation data={data?.centerContent} isLoading={isLoading} />
      case 'image':
        return <ImageView data={data?.centerContent} isLoading={isLoading} />
      case 'video':
        return <Video data={data?.centerContent} isLoading={isLoading} />
      case 'none':
      default:
        return null
    }
  }

  const leftType = displayConfig.leftContentType || 'none'
  const centerType = displayConfig.centerContentType || 'none'
  const rightType = displayConfig.rightContentType || 'none'

  const hasLeft = leftType !== 'none'
  const hasCenter = centerType !== 'none'
  const hasRight = rightType !== 'none'
  const allEmpty = !hasLeft && !hasCenter && !hasRight

  const urgent = displayConfig.urgent || {}
  const urgentActive = Boolean(urgent.active && urgent.message)
  const urgentFullscreen = urgentActive && urgent.mode === 'fullscreen'
  const isNightMode = checkIsNightMode(now, displayConfig.nightMode, urgentActive)

  if (isNightMode) {
    const offset = (now.getMinutes() % 5) * 6
    return (
      <main
        className={`h-screen w-screen overflow-hidden bg-black flex flex-col items-center justify-center select-none relative ${
          !showControls ? 'cursor-none' : ''
        }`}
        onMouseLeave={() => {
          if (timeoutRef.current) clearTimeout(timeoutRef.current)
          setShowControls(false)
        }}
      >
        <div
          className={`absolute top-4 right-4 z-40 transition-all duration-300 ${
            showControls
              ? 'opacity-90 hover:opacity-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 -translate-y-1 pointer-events-none'
          }`}
        >
          <button
            onClick={toggleFullscreen}
            className="px-3 py-2 rounded-lg bg-zinc-900/90 border border-white/15 text-zinc-200 hover:text-white cursor-pointer flex items-center gap-1.5 text-xs font-medium"
            title="Pełny ekran (Klawisz F)"
          >
            {isFullscreen ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
            <span>{isFullscreen ? 'Zamknij' : 'Pełny ekran'}</span>
          </button>
        </div>

        <div
          className="flex flex-col items-center gap-2 transition-transform duration-1000"
          style={{ transform: `translate(${offset}px, ${offset}px)` }}
        >
          <span className="font-mono tabular-nums text-7xl sm:text-8xl font-bold text-zinc-700 tracking-tight">
            {now.getHours().toString().padStart(2, '0')}:
            {now.getMinutes().toString().padStart(2, '0')}
          </span>
          <span className="text-sm sm:text-base text-zinc-800 capitalize font-medium">
            {now.toLocaleDateString('pl-PL', {
              weekday: 'long',
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}
          </span>
        </div>
      </main>
    )
  }

  return (
    <main
      data-theme={displayConfig.colorTheme || 'amber'}
      className={`h-screen w-screen overflow-hidden flex flex-col justify-between bg-[#090b10] text-white select-none relative ${
        !showControls ? 'cursor-none' : ''
      }`}
      onMouseLeave={() => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current)
        setShowControls(false)
      }}
    >
      <div
        className={`absolute top-4 right-4 z-40 transition-all duration-300 ${
          showControls
            ? 'opacity-90 hover:opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-1 pointer-events-none'
        }`}
      >
        <button
          onClick={toggleFullscreen}
          className="px-3 py-2 rounded-lg bg-zinc-900/90 border border-white/15 text-zinc-200 hover:text-white cursor-pointer flex items-center gap-1.5 text-xs font-medium"
          title="Pełny ekran (Klawisz F)"
        >
          {isFullscreen ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
          <span>{isFullscreen ? 'Zamknij' : 'Pełny ekran'}</span>
        </button>
      </div>

      {urgentActive && !urgentFullscreen && (
        <div className="w-full shrink-0 bg-red-600 text-white px-6 py-3 flex items-center justify-center gap-3 text-lg xl:text-2xl font-bold border-b border-red-400/50">
          <AlertTriangle className="size-6 xl:size-7 shrink-0" />
          <span className="uppercase tracking-wide text-sm xl:text-base font-extrabold bg-black/25 px-2.5 py-0.5 rounded-md shrink-0">
            Komunikat pilny
          </span>
          <span className="truncate">{urgent.message}</span>
        </div>
      )}

      <div className="flex-1 w-full p-3 md:p-4 flex items-center justify-center overflow-hidden">
        {urgentFullscreen ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-6 p-8 md:p-12 rounded-2xl bg-red-950/90 border-2 border-red-500 text-center">
            <span className="size-20 rounded-2xl bg-red-500/20 border border-red-400/50 flex items-center justify-center text-red-300">
              <AlertTriangle className="size-11" />
            </span>
            <span className="uppercase tracking-widest text-sm xl:text-base font-extrabold px-4 py-1 rounded-full bg-red-600 text-white">
              Komunikat pilny
            </span>
            <h1 className="text-4xl xl:text-6xl font-extrabold text-white leading-tight max-w-5xl break-words">
              {urgent.message}
            </h1>
          </div>
        ) : allEmpty ? (
          <div className="flex flex-col items-center justify-center text-center p-8 gap-4 max-w-lg">
            <div className="size-20 rounded-2xl bg-[#121621] border border-white/10 flex items-center justify-center text-brand">
              <Tv className="size-10" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              System Telewizji Szkolnej
            </h1>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Ekran jest aktywny. Skonfiguruj wyświetlane panele (ogłoszenia, zastępstwa, prezentację lub wideo) w panelu administracyjnym.
            </p>
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center gap-4">
            {hasLeft && (
              <div
                className={`h-full flex items-center justify-center transition-all duration-300 ${
                  !hasCenter && !hasRight
                    ? 'w-full max-w-4xl'
                    : 'w-full max-w-[440px] xl:max-w-[500px] shrink-0'
                }`}
              >
                {renderAdditionalContent(leftType)}
              </div>
            )}

            {hasCenter && (
              <div
                className={`h-full flex-1 flex items-center justify-center rounded-2xl overflow-hidden transition-all duration-300 ${
                  !hasLeft && !hasRight ? 'w-full max-w-7xl' : 'w-full'
                }`}
              >
                {renderCenterContent(centerType)}
              </div>
            )}

            {hasRight && (
              <div
                className={`h-full flex items-center justify-center transition-all duration-300 ${
                  !hasCenter && !hasLeft
                    ? 'w-full max-w-4xl'
                    : 'w-full max-w-[440px] xl:max-w-[500px] shrink-0'
                }`}
              >
                {renderAdditionalContent(rightType)}
              </div>
            )}
          </div>
        )}
      </div>

      <footer className="w-full shrink-0">
        {(displayConfig.showNewsTicker ?? true) && <NewsTicker data={data?.news} />}
        <InfoBar
          luckyNumber={displayConfig.luckyNumber}
          weather={displayConfig.weather}
          showWeather={displayConfig.showWeather}
          countdown={displayConfig.countdown}
          lessonSchedule={data?.lessonSchedule}
          showBellCountdown={displayConfig.showBellCountdown ?? true}
        />
      </footer>
    </main>
  )
}
