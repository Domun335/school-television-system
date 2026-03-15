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
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

export default function AdminIframe() {
  const { data: iframe, isLoading, mutate } = useSWR('/api/iframe', fetcher)
  const { trigger, isMutating } = useSWRMutation('/api/iframe', mutator)

  const [src, setSrc] = useState('')
  const [style, setStyle] = useState('')
  const [error, setError] = useState(null)

  useEffect(() => {
    setSrc(iframe?.src || '')
    setStyle(iframe?.style || '')
  }, [iframe])

  const handleSubmit = async () => {
    const res = await trigger({
      id: undefined,
      data: { src, style },
      method: 'PATCH',
    })

    const resData = await res.json()

    if (!res.ok) {
      setError(resData?.message || 'Coś poszło nie tak')
      return
    }

    toast.success(resData.message)
    setError(null)
    await mutate()
  }

  const restoreData = () => {
    setSrc(iframe?.src || '')
    setStyle(iframe?.style || '')
    setError(null)
  }

  if (isLoading) return <Spinner />

  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4">
      <Card className="w-full max-w-md rounded-2xl shadow-lg">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-semibold">Własny komponent</CardTitle>
          <CardDescription className="text-sm">
            Podaj link do swojego komponentu iframe. Po zatwierdzeniu zmian, iframe
            zostanie dodany
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-2">
          <div className="flex flex-col gap-2">
            <Field>
              <FieldLabel className="text-sm font-medium">Link do iframe</FieldLabel>
              <FieldContent>
                <Input
                  id="src"
                  placeholder="Link do iframe"
                  value={src}
                  onChange={(e) => setSrc(e.target.value)}
                  disabled={isMutating}
                />
                <FieldError>
                  {error?.src?.map((msg, i) => (
                    <p key={i}>{msg}</p>
                  ))}
                </FieldError>
              </FieldContent>
            </Field>

            <Field>
              <FieldLabel className="text-sm font-medium">Style dla iframe</FieldLabel>
              <FieldContent>
                <Input
                  id="style"
                  placeholder="Ostylowanie iframe"
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  disabled={isMutating}
                />
                <FieldError>
                  {error?.style?.map((msg, i) => (
                    <p key={i}>{msg}</p>
                  ))}
                </FieldError>
              </FieldContent>
            </Field>

            {error && !error.src && !error.style && (
              <p className="text-sm text-red-500 col-span-full">{error}</p>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex gap-3">
          <Button className="flex-1 gap-2" onClick={handleSubmit} disabled={isMutating}>
            {isMutating && <Spinner className="h-4 w-4" />}
            {isMutating ? 'Zapisywanie…' : 'Ustaw'}
          </Button>

          <Button
            variant="outline"
            className="flex-1"
            onClick={restoreData}
            disabled={isMutating}
          >
            Anuluj
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
