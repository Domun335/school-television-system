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
import { Globe, ExternalLink } from 'lucide-react'

function IframeForm({ initialSrc = '', initialStyle = '', mutate }) {
  const { trigger, isMutating } = useSWRMutation('/api/iframe', mutator)
  const [src, setSrc] = useState(initialSrc)
  const [style, setStyle] = useState(initialStyle)
  const [error, setError] = useState(null)

  const handleSrcChange = (val) => {
    let cleanVal = val.trim()
    const match = cleanVal.match(/src=["']([^"']+)["']/i)
    if (match) {
      cleanVal = match[1].trim()
      toast.info('Wyodrębniono adres URL z wklejonego kodu iframe')
    }
    setSrc(cleanVal)
    if (error?.src) setError((prev) => ({ ...prev, src: null }))
  }

  const handleSubmit = async () => {
    try {
      let finalSrc = src.trim()
      const match = finalSrc.match(/src=["']([^"']+)["']/i)
      if (match) {
        finalSrc = match[1].trim()
      }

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
            <FieldLabel className="text-sm font-medium">Link do iframe (URL)</FieldLabel>
            <FieldContent>
              <Input
                id="src"
                placeholder="https://... lub wklej kod <iframe>"
                value={src}
                onChange={(e) => handleSrcChange(e.target.value)}
                disabled={isMutating}
                aria-invalid={!!error?.src}
              />
              <FieldError>
                {error?.src?.map((msg, i) => (
                  <p key={i}>{msg}</p>
                ))}
              </FieldError>
            </FieldContent>
          </Field>

          <Field data-invalid={!!error?.style}>
            <FieldLabel className="text-sm font-medium">Opcjonalny styl CSS dla iframe</FieldLabel>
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
            <div className="mt-2 p-3 bg-muted/40 rounded-xl border border-border/60 text-xs flex flex-col gap-2">
              <div className="flex items-center justify-between text-muted-foreground font-medium">
                <span className="flex items-center gap-1.5">
                  <Globe className="size-3.5 text-primary" />
                  Podgląd konfiguracji
                </span>
                <a
                  href={src}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 hover:text-primary transition-colors"
                >
                  Otwórz w nowej karcie <ExternalLink className="size-3" />
                </a>
              </div>
              <div className="h-44 w-full rounded-lg overflow-hidden border bg-background relative">
                <iframe
                  src={src}
                  className="w-full h-full border-0"
                  title="Podgląd Iframe"
                  sandbox="allow-scripts allow-same-origin allow-forms"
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
        <Spinner className="size-10 text-amber-500" />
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
