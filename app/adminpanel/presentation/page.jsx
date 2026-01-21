'use client'

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import useSWRMutation from 'swr/mutation'
import useSWR from 'swr'

import { mutator, fetcher } from '@/lib/helpers'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

const extractGooglePresentationId = (input) => {
  if (!input) return null

  if (/^[a-zA-Z0-9_-]{20,}$/.test(input)) {
    return input
  }

  const match = input.match(/\/d\/([a-zA-Z0-9_-]+)/)
  if (match?.[1]) {
    return match[1]
  }

  return null
}

export default function AdminPresentation() {
  const { data: display, isLoading, mutate } = useSWR('/api/display', fetcher)
  const { trigger, isMutating } = useSWRMutation('/api/display/presentation', mutator)

  const [presentation, setPresentation] = useState('')
  const [error, setError] = useState(null)

  useEffect(() => {
    if (display?.presentationId !== undefined) {
      setPresentation(display.presentationId)
    }
  }, [display])

  const handleSubmit = async () => {
    const presentationId = extractGooglePresentationId(presentation)

    if (!presentationId) {
      setError('Nieprawidłowy link lub ID prezentacji')
      return
    }

    const res = await trigger({
      id: undefined,
      data: { presentationId },
      method: 'POST',
    })

    const resData = await res.json()

    if (!res.ok) {
      setError(resData?.message || 'Coś poszło nie tak')
      return
    }

    toast.success(resData.message)
    setError(null)
    setPresentation(presentationId)
    await mutate()
  }

  const restoreData = () => {
    if (display?.presentationId !== undefined) {
      setPresentation(display.presentationId)
      setError(null)
    }
  }

  if (isLoading) return <Spinner />

  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4">
      <Card className="w-full max-w-md rounded-2xl shadow-lg">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-semibold">Prezentacja</CardTitle>
          <CardDescription className="text-sm">
            Podaj link lub ID do prezentacji z <b>Dysku google</b>. Po zatwierdzeniu
            zmian, prezentacja zostanie zmieniona
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="presentation" className="text-sm font-medium">
              Link do prezentacji z dysku google
            </Label>

            <Input
              id="presentation"
              type="text"
              value={presentation}
              onChange={(e) => setPresentation(e.target.value)}
              disabled={isMutating}
              aria-invalid={!!error}
              className="h-11 text-base"
            />

            {error && <p className="text-xs text-red-500 animate-in fade-in">{error}</p>}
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
