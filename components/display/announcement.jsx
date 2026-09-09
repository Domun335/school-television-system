'use client'

import { useState, useEffect } from 'react'
import { Megaphone, QrCode } from 'lucide-react'
import { Spinner } from '@/components/ui/spinner'
import { fetcher } from '@/lib/helpers'
import { useTvCarousel } from '@/hooks/useTvCarousel'
import DisplaySectionHeader from '@/components/display/DisplaySectionHeader'
import CarouselProgress from '@/components/display/CarouselProgress'
import FormattedContent from '@/components/display/FormattedContent'
import QRCode from 'qrcode'
import useSWR from 'swr'

export default function Announcements({ data: initialData, isLoading: initialLoading }) {
  const shouldFetch = initialData === undefined
  const { data: swrData, isLoading: swrLoading } = useSWR(
    shouldFetch ? '/api/announcement' : null,
    fetcher,
    {
      refreshInterval: 15000,
      revalidateOnFocus: true,
    },
  )

  const announcements = initialData !== undefined ? initialData : swrData || []
  const isLoading = initialLoading !== undefined ? initialLoading : swrLoading

  const { currentIndex: displayIndex, fade } = useTvCarousel(announcements.length, 8000, 350)
  const [qrCodeUrl, setQrCodeUrl] = useState(null)

  const current = announcements[displayIndex]
  const nextIndex = (displayIndex + 1) % announcements.length
  const nextAnnouncement = announcements[nextIndex]

  useEffect(() => {
    let isMounted = true

    if (!current?.linkUrl) {
      const timer = setTimeout(() => {
        if (isMounted) setQrCodeUrl(null)
      }, 0)
      return () => {
        isMounted = false
        clearTimeout(timer)
      }
    }

    QRCode.toDataURL(current.linkUrl, {
      width: 140,
      margin: 1,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (isMounted) setQrCodeUrl(url)
      })
      .catch((err) => {
        console.error('QR code generation error:', err)
        if (isMounted) setQrCodeUrl(null)
      })

    return () => {
      isMounted = false
    }
  }, [current?.linkUrl])

  if (isLoading && announcements.length === 0) {
    return (
      <div className="flex items-center justify-center p-8">
        <Spinner className="size-8 text-brand" />
      </div>
    )
  }

  if (announcements.length === 0) return null

  return (
    <section className="p-2 md:p-3 flex flex-col gap-3 h-full w-full max-w-lg mx-auto">
      <DisplaySectionHeader
        icon={Megaphone}
        title="Ogłoszenia"
        current={displayIndex + 1}
        total={announcements.length}
      />

      <div
        className={`bg-linear-to-br from-gray-800/90 to-gray-900/95 backdrop-blur-md rounded-xl p-6 flex-1 border-2 border-brand/80 shadow-2xl shadow-brand/15 overflow-hidden flex flex-col justify-between transition-opacity duration-350 ${
          fade ? 'opacity-100' : 'opacity-20'
        }`}
      >
        <div className="space-y-4 flex-1 flex flex-col">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <p className="text-gray-400 text-xs uppercase tracking-wider font-medium mb-1">
                Tytuł ogłoszenia
              </p>
              <h3 className="text-2xl font-extrabold text-brand drop-shadow-md line-clamp-2">
                {current?.title}
              </h3>
            </div>
            {qrCodeUrl && (
              <div className="shrink-0 flex flex-col items-center bg-white p-1.5 rounded-xl shadow-lg border border-gray-200 animate-in fade-in zoom-in-95 duration-300">
                <img
                  src={qrCodeUrl}
                  alt="Zeskanuj kod QR"
                  className="size-20 md:size-24 rounded-md object-contain"
                />
                <span className="text-[9px] text-gray-900 font-bold uppercase tracking-wider mt-1 flex items-center gap-1">
                  <QrCode className="size-3 text-brand" /> Zeskanuj
                </span>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-gray-700/60 flex-1 flex flex-col overflow-y-auto">
            <p className="text-gray-400 text-xs uppercase tracking-wider font-medium mb-2">Treść</p>
            <FormattedContent
              content={current?.content}
              className="text-lg text-gray-100 flex-1 leading-relaxed"
            />
          </div>
        </div>

        {current?.createdAt && (
          <div className="pt-3 text-[11px] text-gray-400 text-right border-t border-gray-700/40 mt-3">
            Opublikowano: {current.createdAt}
          </div>
        )}
      </div>

      {announcements.length > 1 && (
        <div className="bg-gray-900/80 rounded-xl p-2.5 px-3 border border-gray-700/60 backdrop-blur-xs flex items-center justify-between text-xs">
          <span className="text-gray-400 font-medium">Następnie:</span>
          <span className="text-gray-200 font-medium truncate ml-2">
            <strong className="text-brand">{nextAnnouncement?.title}</strong>
          </span>
        </div>
      )}

      <CarouselProgress total={announcements.length} current={displayIndex} />
    </section>
  )
}
