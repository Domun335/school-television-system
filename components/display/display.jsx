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
import { Maximize, Minimize, Tv } from 'lucide-react'

import dynamic from 'next/dynamic'
const InfoBar = dynamic(() => import('@/components/display/InfoBar'), { ssr: false })

export default function Display() {
  const { data, isLoading } = useSWR('/api/tv', fetcher, {
    refreshInterval: 10000,
    revalidateOnFocus: true,
  })

  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showControls, setShowControls] = useState(false)
  const timeoutRef = useRef(null)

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

  return (
    <main
      data-theme={displayConfig.colorTheme || 'amber'}
      className={`h-screen w-screen overflow-hidden flex flex-col justify-between bg-linear-to-br from-gray-950 via-black to-gray-900 text-white select-none relative ${
        !showControls ? 'cursor-none' : ''
      }`}
      onMouseLeave={() => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current)
        setShowControls(false)
      }}
    >
      <div
        className={`absolute top-[27px] right-4 z-40 transition-all duration-500 ${
          showControls
            ? 'opacity-80 hover:opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-1 pointer-events-none'
        }`}
      >
        <button
          onClick={toggleFullscreen}
          className="p-2 rounded-lg bg-gray-900/80 border border-gray-700/60 text-gray-300 hover:text-white backdrop-blur-xs cursor-pointer shadow-lg flex items-center gap-1.5 text-xs"
          title="Pełny ekran (Klawisz F)"
        >
          {isFullscreen ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
          <span>{isFullscreen ? 'Zamknij' : 'Pełny ekran'}</span>
        </button>
      </div>

      <div className="flex-1 w-full p-3 md:p-4 flex items-center justify-center overflow-hidden">
        {allEmpty ? (
          <div className="flex flex-col items-center justify-center text-center p-8 space-y-4 max-w-lg">
            <div className="size-20 rounded-2xl bg-brand-muted border border-brand/30 flex items-center justify-center text-brand shadow-xl">
              <Tv className="size-10 animate-pulse" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white drop-shadow-sm">
              System Telewizji Szkolnej
            </h1>
            <p className="text-gray-400 text-sm leading-relaxed">
              Ekran jest aktywny. Skonfiguruj wyświetlane panele (ogłoszenia, zastępstwa, prezentację lub wideo) w panelu administracyjnym.
            </p>
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center gap-4">
            {hasLeft && (
              <div
                className={`h-full flex items-center justify-center transition-all duration-500 ${
                  !hasCenter && !hasRight ? 'w-full max-w-4xl' : 'w-full max-w-md shrink-0'
                }`}
              >
                {renderAdditionalContent(leftType)}
              </div>
            )}

            {hasCenter && (
              <div
                className={`h-full flex-1 flex items-center justify-center rounded-xl overflow-hidden transition-all duration-500 ${
                  !hasLeft && !hasRight ? 'w-full max-w-7xl' : 'w-full'
                }`}
              >
                {renderCenterContent(centerType)}
              </div>
            )}

            {hasRight && (
              <div
                className={`h-full flex items-center justify-center transition-all duration-500 ${
                  !hasCenter && !hasLeft ? 'w-full max-w-4xl' : 'w-full max-w-md shrink-0'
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
        />
      </footer>
    </main>
  )
}
