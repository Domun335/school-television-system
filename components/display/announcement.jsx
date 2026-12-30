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

  const { currentIndex: displayIndex, fade } = useTvCarousel(announcements.length, 9000, 300)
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
    <section className="p-1.5 flex flex-col gap-3 h-full w-full">
      <DisplaySectionHeader
        icon={Megaphone}
        title="Ogłoszenia"
        current={displayIndex + 1}
        total={announcements.length}
      />

      <article
        className={`bg-[#121621] border border-white/10 rounded-2xl p-6 flex-1 min-h-0 overflow-hidden flex flex-col justify-between transition-opacity duration-300 ${
          fade ? 'opacity-100' : 'opacity-15'
        }`}
      >
        <div className="flex flex-col gap-4 flex-1 min-h-0 overflow-hidden">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0 flex flex-col gap-2.5">
              <div className="h-1 w-12 rounded-full bg-brand" />
              <h3 className="text-2xl xl:text-3xl font-extrabold text-white leading-snug line-clamp-3">
                {current?.title}
              </h3>
            </div>
            {qrCodeUrl && (
              <div className="shrink-0 flex flex-col items-center bg-white p-1.5 rounded-xl">
                <img
                  src={qrCodeUrl}
                  alt="Zeskanuj kod QR"
                  className="size-20 xl:size-24 rounded-md object-contain"
                />
                <span className="text-[10px] text-zinc-900 font-bold uppercase tracking-wider mt-1 flex items-center gap-1">
                  <QrCode className="size-3" /> Zeskanuj
                </span>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-white/10 flex-1 min-h-0 overflow-hidden">
            <FormattedContent content={current?.content} size="tv" />
          </div>
        </div>

        {current?.createdAt && (
          <div className="pt-3 text-xs text-zinc-500 text-right border-t border-white/10 mt-3 font-mono tabular-nums">
            {current.createdAt}
          </div>
        )}
      </article>

      {announcements.length > 1 && (
        <div className="bg-[#121621] border border-white/10 rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs xl:text-sm">
          <span className="text-zinc-400 shrink-0">Następnie:</span>
          <span className="text-white font-semibold truncate">
            {nextAnnouncement?.title}
          </span>
        </div>
      )}

      <CarouselProgress total={announcements.length} current={displayIndex} />
    </section>
  )
}
