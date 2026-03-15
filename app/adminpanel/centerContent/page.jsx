'use client'

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Field, FieldLabel, FieldContent } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import useSWR from 'swr'
import useSWRMutation from 'swr/mutation'

import { fetcher, mutator } from '@/lib/helpers'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

export default function AdminCenterContent() {
  const [typ, setTyp] = useState('none')
  const [file, setFile] = useState(null)
  const [time, setTime] = useState(10)
  const [error, setError] = useState(null)

  const {
    data: centerContent,
    isLoading,
    mutate,
  } = useSWR(`/api/centerContent?typ=${typ}`, fetcher)

  const { trigger, isMutating } = useSWRMutation('/api/centerContent', mutator)

  useEffect(() => {
    if (centerContent) {
      setTime(centerContent.timePerSlide || 0)
      setFile(null)
    }
  }, [centerContent])

  const handleSubmit = async () => {
    const formData = new FormData()
    if (file) formData.append('file', file)
    formData.append('typ', typ)
    formData.append('timePerSlide', Number(time))

    const res = await trigger({
      id: undefined,
      data: formData,
      method: 'PATCH',
    })

    if (!res.ok) {
      const resData = await res.json()
      setError(resData?.message || 'Coś poszło nie tak')
      return
    }

    toast.success('Zapisano ustawienia dla tego typu')
    setError(null)
    await mutate()
  }

  const restoreData = () => {
    setTime(centerContent?.timePerSlide || 10)
    setFile(null)
    setError(null)
  }

  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4">
      <Card className="w-full max-w-md rounded-2xl shadow-lg">
        <CardHeader className="text-center">
          <CardTitle>Ustawienia treści per typ</CardTitle>
          <CardDescription>
            Każdy typ treści (obraz, wideo, prezentacja) ma swoje własne, niezależne
            ustawienia.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <Field>
            <FieldLabel>Wybierz typ do edycji</FieldLabel>
            <FieldContent>
              <Select value={typ} onValueChange={setTyp} disabled={isMutating}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Brak</SelectItem>
                  <SelectItem value="presentation">Prezentacja</SelectItem>
                  <SelectItem value="image">Obraz</SelectItem>
                  <SelectItem value="video">Film</SelectItem>
                </SelectContent>
              </Select>
            </FieldContent>
          </Field>

          {isLoading ? (
            <div className="flex justify-center p-4">
              <Spinner />
            </div>
          ) : (
            <>
              <Field>
                <FieldLabel>Czas wyświetlania slaidu (sekundy)</FieldLabel>
                <FieldContent>
                  <Input
                    type="number"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    disabled={isMutating || typ != 'presentation'}
                  />
                </FieldContent>
              </Field>

              <Field>
                <FieldLabel>Wgraj nowy plik dla: {typ}</FieldLabel>
                <FieldContent>
                  <Input
                    type="file"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    disabled={isMutating}
                  />
                </FieldContent>
              </Field>

              {centerContent?.path && (
                <p className="text-xs text-muted-foreground italic">
                  Obecny plik dla {typ}: {centerContent.path}
                </p>
              )}
            </>
          )}

          {error && <p className="text-xs text-red-500 animate-in fade-in">{error}</p>}
        </CardContent>

        <CardFooter className="flex gap-3">
          <Button
            className="flex-1"
            onClick={handleSubmit}
            disabled={isMutating || isLoading}
          >
            {isMutating ? 'Zapisywanie...' : 'Zapisz zmiany'}
          </Button>
          <Button
            variant="outline"
            onClick={restoreData}
            disabled={isMutating || isLoading}
          >
            Resetuj
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
