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
import { useState } from 'react'
import { toast } from 'sonner'

function CenterContentForm({ typ, centerContent, mutate }) {
  const { trigger, isMutating } = useSWRMutation('/api/centerContent', mutator)
  const [file, setFile] = useState(null)
  const [time, setTime] = useState(centerContent?.timePerSlide || 10)
  const [error, setError] = useState(null)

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

    toast.success('Zapisano ustawienia dla wybranego typu')
    setError(null)
    setFile(null)
    await mutate()
  }

  const restoreData = () => {
    setTime(centerContent?.timePerSlide || 10)
    setFile(null)
    setError(null)
  }

  return (
    <>
      <div className="space-y-4 pt-2">
        <Field>
          <FieldLabel>Czas wyświetlania slajdu (sekundy)</FieldLabel>
          <FieldContent>
            <Input
              type="number"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              disabled={isMutating || typ !== 'presentation'}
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
          <p className="text-xs text-muted-foreground italic break-all">
            Obecny plik dla {typ}: {centerContent.path}
          </p>
        )}

        {error && <p className="text-xs text-red-500 animate-in fade-in">{error}</p>}
      </div>

      <CardFooter className="flex gap-3 px-0 pt-6">
        <Button
          className="flex-1 cursor-pointer"
          onClick={handleSubmit}
          disabled={isMutating}
        >
          {isMutating && <Spinner className="size-4 mr-2" />}
          {isMutating ? 'Zapisywanie...' : 'Zapisz zmiany'}
        </Button>
        <Button
          variant="outline"
          className="cursor-pointer"
          onClick={restoreData}
          disabled={isMutating}
        >
          Resetuj
        </Button>
      </CardFooter>
    </>
  )
}

export default function AdminCenterContent() {
  const [typ, setTyp] = useState('presentation')

  const {
    data: centerContent,
    isLoading,
    mutate,
  } = useSWR(`/api/centerContent?typ=${typ}`, fetcher)

  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4">
      <Card className="w-full max-w-md rounded-2xl shadow-lg border">
        <CardHeader className="text-center">
          <CardTitle>Ustawienia treści centralnej</CardTitle>
          <CardDescription>
            Każdy typ treści (prezentacja PDF, obraz, film) posiada swoje własne pliki i niezależne ustawienia.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <Field>
            <FieldLabel>Wybierz typ do edycji</FieldLabel>
            <FieldContent>
              <Select value={typ} onValueChange={setTyp}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Brak</SelectItem>
                  <SelectItem value="presentation">Prezentacja PDF</SelectItem>
                  <SelectItem value="image">Obraz</SelectItem>
                  <SelectItem value="video">Film wideo</SelectItem>
                </SelectContent>
              </Select>
            </FieldContent>
          </Field>

          {isLoading ? (
            <div className="flex justify-center p-8">
              <Spinner className="size-8 text-amber-500" />
            </div>
          ) : (
            <CenterContentForm
              key={`${typ}-${centerContent?.id || 'new'}`}
              typ={typ}
              centerContent={centerContent}
              mutate={mutate}
            />
          )}
        </CardContent>
      </Card>
    </main>
  )
}
