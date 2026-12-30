'use client'

import { useEffect, useState } from 'react'
import {
  ChevronDown,
  ExternalLink,
  Globe,
  PanelLeft,
  PanelsTopLeft,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react'
import { toast } from 'sonner'
import useSWR from 'swr'
import useSWRMutation from 'swr/mutation'
import AdminErrorState from '@/components/admin/AdminErrorState'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldContent, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { detectEmbedPlatform, sanitizeCssProperties, transformEmbedUrl } from '@/lib/embedHelper'
import { fetcher, mutator } from '@/lib/helpers'

const FULL_STYLE = 'width: 100%; height: 100%; border: none;'
const NARROW_STYLE = 'width: 100%; height: 100%; max-width: 480px; margin: 0 auto; border: none;'
const layouts = [
  { label: 'Szeroki', style: FULL_STYLE, icon: PanelsTopLeft },
  { label: 'Wąski', style: NARROW_STYLE, icon: PanelLeft },
]
const platformNames = {
  instagram: 'Instagram',
  youtube: 'YouTube',
  spotify: 'Spotify',
  tiktok: 'TikTok',
}

function IframePreview({ src, style, hasInput }) {
  const [previewSrc, setPreviewSrc] = useState(src)

  useEffect(() => {
    const timer = setTimeout(() => setPreviewSrc(src), 350)
    return () => clearTimeout(timer)
  }, [src])

  return (
    <Card className="min-w-0 gap-4 py-4">
      <CardHeader className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5">
        <CardTitle className="flex items-center gap-2 text-base">
          <Globe className="size-4 text-brand" />
          Podgląd osadzenia
        </CardTitle>
        {src && (
          <Button asChild size="sm" variant="outline">
            <a href={src} target="_blank" rel="noreferrer">
              Otwórz stronę <ExternalLink data-icon="inline-end" />
            </a>
          </Button>
        )}
      </CardHeader>
      <CardContent className="min-w-0 px-4 sm:px-5">
        <div className="flex h-64 items-center justify-center overflow-hidden rounded-lg border
          bg-muted/40 xl:h-[clamp(17rem,45vh,28rem)]">
          {src && previewSrc ? (
            <iframe
              src={previewSrc}
              style={sanitizeCssProperties(style)}
              className={`size-full min-w-0 border-0 bg-background ${
                detectEmbedPlatform(previewSrc) === 'instagram' ? 'max-w-lg' : 'max-w-full'
              }`}
              title="Podgląd osadzonej strony"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation"
            />
          ) : (
            <div className="flex max-w-xs flex-col items-center gap-3 px-5 text-center">
              <div className="grid size-11 place-items-center rounded-lg border bg-background">
                <Globe className="size-5 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium">
                {src ? 'Ładowanie podglądu…' : hasInput ? 'Sprawdź adres strony' : 'Brak adresu strony'}
              </p>
              {!src && (
                <p className="text-sm text-muted-foreground">
                  Wpisz lub wklej adres w polu ustawień, aby zobaczyć podgląd.
                </p>
              )}
            </div>
          )}
        </div>
        {src && (
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Jeśli podgląd się nie wyświetla, strona może blokować osadzanie. Sprawdź ją w nowej karcie.
          </p>
        )}
      </CardContent>
    </Card>
  )
}

function IframeForm({ initialSrc, initialStyle, mutate }) {
  const { trigger, isMutating } = useSWRMutation('/api/iframe', mutator)
  const [src, setSrc] = useState(initialSrc)
  const [style, setStyle] = useState(initialStyle)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [error, setError] = useState(null)

  const embedSrc = transformEmbedUrl(src)
  const validSrc = /^https?:\/\//i.test(embedSrc) && URL.canParse(embedSrc) ? embedSrc : ''
  const platform = /^https:\/\/www\.youtube-nocookie\.com\//i.test(validSrc)
    ? 'youtube'
    : detectEmbedPlatform(validSrc)
  const hasChanges =
    embedSrc !== transformEmbedUrl(initialSrc) || style.trim() !== initialStyle.trim()

  const restoreData = () => {
    setSrc(initialSrc)
    setStyle(initialStyle)
    setError(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!hasChanges || isMutating) return

    if (embedSrc && !validSrc) {
      setError({ src: ['Wprowadź poprawny adres HTTP lub HTTPS.'] })
      return
    }

    try {
      const response = await trigger({
        data: { src: embedSrc, style: style.trim() },
        method: 'PATCH',
      })
      const result = await response.json()

      if (!response.ok) {
        if (typeof result.message === 'object' && result.message) {
          setError(result.message)
          if (result.message.style?.length) setShowAdvanced(true)
        } else {
          setError({ message: result.message || 'Nie udało się zapisać ustawień.' })
        }
        return
      }

      toast.success(result.message || 'Zapisano ustawienia')
      setError(null)
      await mutate()
    } catch (error) {
      console.error('Iframe submit error:', error)
      setError({ message: 'Błąd połączenia z serwerem.' })
    }
  }

  return (
    <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(19rem,2fr)_minmax(0,3fr)]">
      <form className="min-w-0" onSubmit={handleSubmit}>
        <Card className="gap-4 py-4">
          <CardHeader className="px-4 sm:px-5">
            <CardTitle className="text-base">Ustawienia osadzenia</CardTitle>
          </CardHeader>
          <CardContent className="px-4 sm:px-5">
            <FieldGroup className="gap-4">
              <Field data-invalid={Boolean(error?.src?.length)}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <FieldLabel htmlFor="iframe-src">Adres strony</FieldLabel>
                  {platformNames[platform] && (
                    <Badge variant="secondary">{platformNames[platform]}</Badge>
                  )}
                </div>
                <FieldContent>
                  <Input
                    id="iframe-src"
                    inputMode="url"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="https://szkola.pl/plan"
                    value={src}
                    onChange={(event) => {
                      setSrc(event.target.value)
                      setError((current) => current && { ...current, src: null })
                    }}
                    disabled={isMutating}
                    aria-invalid={Boolean(error?.src?.length)}
                    aria-describedby={
                      error?.src?.length ? 'iframe-src-help iframe-src-error' : 'iframe-src-help'
                    }
                  />
                  <p id="iframe-src-help" className="text-xs leading-relaxed text-muted-foreground">
                    Możesz wkleić adres strony, link do filmu lub kod osadzenia iframe.
                  </p>
                  <FieldError
                    id="iframe-src-error"
                    errors={error?.src?.map((message) => ({ message }))}
                  />
                </FieldContent>
              </Field>

              <div className="flex flex-col gap-2" role="group" aria-labelledby="iframe-layout">
                <p id="iframe-layout" className="text-sm font-medium">Szerokość w kolumnie TV</p>
                <div className="grid grid-cols-2 gap-2">
                  {layouts.map(({ label, style: preset, icon: Icon }) => {
                    const selected = (style.trim() || FULL_STYLE) === preset
                    return (
                      <Button
                        key={label}
                        type="button"
                        variant={selected ? 'secondary' : 'outline'}
                        aria-pressed={selected}
                        onClick={() => {
                          setStyle(preset)
                          setError((current) => current && { ...current, style: null })
                        }}
                        disabled={isMutating}
                        className="justify-start aria-pressed:border-brand/50 aria-pressed:bg-brand/10"
                      >
                        <Icon data-icon="inline-start" /> {label}
                      </Button>
                    )
                  })}
                </div>
              </div>

              <div className="rounded-lg border">
                <button
                  type="button"
                  aria-controls="iframe-advanced"
                  aria-expanded={showAdvanced}
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="group flex w-full cursor-pointer items-center justify-between gap-2
                    rounded-lg px-3 py-2.5 text-sm hover:bg-muted/50"
                >
                  <span className="flex items-center gap-2">
                    <SlidersHorizontal className="size-4 text-muted-foreground" /> Własny styl CSS
                  </span>
                  <ChevronDown className="size-4 transition-transform group-aria-expanded:rotate-180" />
                </button>
                <div id="iframe-advanced" hidden={!showAdvanced} className="border-t p-3">
                  <Field data-invalid={Boolean(error?.style?.length)}>
                    <FieldLabel htmlFor="iframe-style" className="sr-only">Deklaracje CSS</FieldLabel>
                    <Textarea
                      id="iframe-style"
                      placeholder={FULL_STYLE}
                      value={style}
                      onChange={(event) => {
                        setStyle(event.target.value)
                        setError((current) => current && { ...current, style: null })
                      }}
                      disabled={isMutating}
                      rows={3}
                      spellCheck={false}
                      className="font-mono text-xs"
                      aria-invalid={Boolean(error?.style?.length)}
                      aria-describedby={error?.style?.length ? 'iframe-style-error' : undefined}
                    />
                    <FieldError
                      id="iframe-style-error"
                      errors={error?.style?.map((message) => ({ message }))}
                    />
                  </Field>
                </div>
              </div>

              {error?.message && <p role="alert" className="text-sm text-destructive">{error.message}</p>}
            </FieldGroup>
          </CardContent>
          <CardFooter className="flex flex-wrap items-center gap-2 border-t px-4 pt-3 sm:px-5">
            <Button type="submit" disabled={!hasChanges || isMutating}>
              {isMutating && <Spinner data-icon="inline-start" />}
              {isMutating ? 'Zapisywanie…' : 'Zapisz ustawienia'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={restoreData}
              disabled={!hasChanges || isMutating}
            >
              <RotateCcw data-icon="inline-start" /> Cofnij
            </Button>
          </CardFooter>
        </Card>
      </form>
      <IframePreview src={validSrc} style={style} hasInput={Boolean(src.trim())} />
    </div>
  )
}

export default function AdminIframe() {
  const { data: iframe, error, isLoading, mutate } = useSWR('/api/iframe', fetcher)

  return (
    <main className="flex w-full min-w-0 flex-col gap-4">
      <AdminPageHeader
        title="Osadzona strona"
        icon={Globe}
        description="Ustaw stronę, którą można wyświetlić w bocznej kolumnie ekranu TV."
      />
      {isLoading ? (
        <div className="flex min-h-64 items-center justify-center" role="status">
          <Spinner className="size-6 text-brand" />
          <span className="sr-only">Ładowanie ustawień osadzenia…</span>
        </div>
      ) : error ? (
        <AdminErrorState
          title="Nie udało się pobrać ustawień osadzonej strony"
          onRetry={() => mutate()}
        />
      ) : (
        <IframeForm
          key={JSON.stringify([iframe?.src, iframe?.style])}
          initialSrc={iframe?.src || ''}
          initialStyle={iframe?.style || ''}
          mutate={mutate}
        />
      )}
    </main>
  )
}
