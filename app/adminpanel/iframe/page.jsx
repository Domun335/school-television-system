'use client'

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Field, FieldLabel, FieldContent, FieldError } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import useSWRMutation from 'swr/mutation'
import useSWR from 'swr'

import { mutator, fetcher } from '@/lib/helpers'
import { useState } from 'react'
import { toast } from 'sonner'
import { Globe, ExternalLink, Sparkles, Instagram, Youtube, Music } from 'lucide-react'
import { transformEmbedUrl, detectEmbedPlatform, sanitizeCssProperties } from '@/lib/embedHelper'

function IframeForm({ initialSrc = '', initialStyle = '', mutate }) {
  const { trigger, isMutating } = useSWRMutation('/api/iframe', mutator)
  const [src, setSrc] = useState(initialSrc)
  const [style, setStyle] = useState(initialStyle)
  const [error, setError] = useState(null)

  const currentPlatform = detectEmbedPlatform(src)

  const handleSrcChange = (val) => {
    const cleanVal = transformEmbedUrl(val)
    const platform = detectEmbedPlatform(cleanVal)

    if (platform === 'instagram') {
      toast.info('Wykryto link do Instagrama — przygotowano widżet embed')
      if (!style.trim()) {
        setStyle('width: 100%; height: 100%; max-width: 480px; margin: 0 auto; border: none;')
      }
    } else if (platform === 'youtube') {
      toast.info('Wykryto link do YouTube — przygotowano odtwarzacz embed')
    } else if (platform === 'spotify') {
      toast.info('Wykryto link do Spotify — przygotowano widżet embed')
    }

    setSrc(cleanVal)
    if (error?.src) setError((prev) => ({ ...prev, src: null }))
  }

  const handleSubmit = async () => {
    try {
      const finalSrc = transformEmbedUrl(src)

      const res = await trigger({
        id: undefined,
        data: { src: finalSrc, style: style.trim() },
        method: 'PATCH',
      })

      const resData = await res.json()

      if (!res.ok) {
        setError(resData?.message)
        const errMsg =
          typeof resData?.message === 'string'
            ? resData.message
            : resData?.message?.src?.[0] || resData?.message?.style?.[0] || 'Wystąpił błąd walidacji'
        toast.error(errMsg)
        return
      }

      toast.success(resData?.message || 'Zapisano pomyślnie')
      setError(null)
      await mutate()
    } catch (err) {
      console.error('Iframe submit error:', err)
      toast.error('Błąd połączenia z serwerem')
    }
  }

  const restoreData = () => {
    setSrc(initialSrc)
    setStyle(initialStyle)
    setError(null)
  }

  return (
    <>
      <CardContent className="pt-2">
        <div className="flex flex-col gap-4">
          <Field data-invalid={!!error?.src}>
            <div className="flex items-center justify-between">
              <FieldLabel className="text-sm font-medium">Link lub kod osadzenia (URL)</FieldLabel>
              {currentPlatform === 'instagram' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-pink-500 bg-pink-500/10 border border-pink-500/30 px-2 py-0.5 rounded-full">
                  <Instagram className="size-3" /> Instagram Embed
                </span>
              )}
              {currentPlatform === 'youtube' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-500 bg-red-500/10 border border-red-500/30 px-2 py-0.5 rounded-full">
                  <Youtube className="size-3" /> YouTube Embed
                </span>
              )}
              {currentPlatform === 'spotify' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-500 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  <Music className="size-3" /> Spotify Embed
                </span>
              )}
            </div>
            <FieldContent>
              <Input
                id="src"
                placeholder="np. https://instagram.com/p/... lub kod <iframe> / <blockquote>"
                value={src}
                onChange={(e) => handleSrcChange(e.target.value)}
                disabled={isMutating}
                aria-invalid={!!error?.src}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Możesz wkleić bezpośredni link do posta Instagrama, rolki Reels, filmu YouTube lub zwykły adres strony.
              </p>
              <FieldError>
                {error?.src?.map((msg, i) => (
                  <p key={i}>{msg}</p>
                ))}
              </FieldError>
            </FieldContent>
          </Field>

          <Field data-invalid={!!error?.style}>
            <div className="flex items-center justify-between">
              <FieldLabel className="text-sm font-medium">Opcjonalny styl CSS dla iframe</FieldLabel>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setStyle('width: 100%; height: 100%; max-width: 480px; margin: 0 auto; border: none;')
                  }
                  className="text-[10px] text-brand hover:underline cursor-pointer"
                >
                  Styl Instagram
                </button>
                <span className="text-muted-foreground text-[10px]">•</span>
                <button
                  type="button"
                  onClick={() => setStyle('width: 100%; height: 100%; border: none;')}
                  className="text-[10px] text-brand hover:underline cursor-pointer"
                >
                  Pełny wymiar
                </button>
              </div>
            </div>
            <FieldContent>
              <Input
                id="style"
                placeholder="width: 100%; height: 100%; border: none;"
                value={style}
                onChange={(e) => {
                  setStyle(e.target.value)
                  if (error?.style) setError((prev) => ({ ...prev, style: null }))
                }}
                disabled={isMutating}
                aria-invalid={!!error?.style}
              />
              <FieldError>
                {error?.style?.map((msg, i) => (
                  <p key={i}>{msg}</p>
                ))}
              </FieldError>
            </FieldContent>
          </Field>

          {error && typeof error === 'string' && (
            <p className="text-sm text-red-500">{error}</p>
          )}

          {src && (
            <div className="mt-2 p-3 bg-muted/40 rounded-xl border border-border/60 text-xs flex flex-col gap-2 animate-in fade-in">
              <div className="flex items-center justify-between text-muted-foreground font-medium">
                <span className="flex items-center gap-1.5">
                  <Globe className="size-3.5 text-primary" />
                  Podgląd widżetu na żywo
                </span>
                <a
                  href={src}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 hover:text-primary transition-colors font-semibold"
                >
                  Otwórz w nowej karcie <ExternalLink className="size-3" />
                </a>
              </div>
              <div className="h-64 w-full rounded-lg overflow-hidden border bg-background relative flex items-center justify-center">
                <iframe
                  src={src}
                  style={sanitizeCssProperties(style)}
                  className={`w-full h-full border-0 ${
                    currentPlatform === 'instagram' ? 'max-w-md mx-auto' : ''
                  }`}
                  title="Podgląd Iframe"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation"
                />
              </div>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="flex gap-3">
        <Button className="flex-1 gap-2 cursor-pointer" onClick={handleSubmit} disabled={isMutating}>
          {isMutating && <Spinner className="h-4 w-4" />}
          {isMutating ? 'Zapisywanie…' : 'Zapisz'}
        </Button>

        <Button
          variant="outline"
          className="flex-1 cursor-pointer"
          onClick={restoreData}
          disabled={isMutating}
        >
          Anuluj
        </Button>
      </CardFooter>
    </>
  )
}

export default function AdminIframe() {
  const { data: iframe, isLoading, mutate } = useSWR('/api/iframe', fetcher)

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Spinner className="size-10 text-brand" />
      </div>
    )
  }

  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4 py-8">
      <Card className="w-full max-w-lg rounded-2xl shadow-lg border">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-semibold">Własny komponent Iframe</CardTitle>
          <CardDescription className="text-sm">
            Podaj adres URL lub wklej cały kod iframe (np. plan lekcji, dzwonki, widget pogody). Po zapisaniu iframe pojawi się na tablicy.
          </CardDescription>
        </CardHeader>

        <IframeForm
          key={`${iframe?.src}-${iframe?.style}`}
          initialSrc={iframe?.src || ''}
          initialStyle={iframe?.style || ''}
          mutate={mutate}
        />
      </Card>
    </main>
  )
}
