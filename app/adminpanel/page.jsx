'use client'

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

import { mutator, fetcher } from '@/lib/helpers'
import { useState, useEffect } from 'react'
import useSWRMutation from 'swr/mutation'
import { toast } from 'sonner'
import useSWR from 'swr'

export default function AdminPanel() {
  const { data: display, isLoading, mutate } = useSWR('/api/display', fetcher)
  const { trigger, isMutating } = useSWRMutation('/api/display', mutator)

  const [leftContentType, setLeftContentType] = useState('none')
  const [centerContentType, setCenterContentType] = useState('none')
  const [rightContentType, setRightContentType] = useState('none')
  const [error, setError] = useState(null)

  useEffect(() => {
    setLeftContentType(display?.leftContentType || 'none')
    setCenterContentType(display?.centerContentType || 'none')
    setRightContentType(display?.rightContentType || 'none')
  }, [display])

  const handleSubmit = async () => {
    try {
      const res = await trigger({
        id: undefined,
        data: { leftContentType, centerContentType, rightContentType },
        method: 'PATCH',
      })

      if (!res.ok) {
        const resData = await res.json()
        setError(resData?.message || 'Coś poszło nie tak')
        toast.error(resData?.message || 'Błąd serwera przy ustawianiu treści')
        return
      }

      const resData = await res.json()
      toast.success(resData.message)
      setError(null)
      await mutate()
    } catch (err) {
      setError('Nieoczekiwany błąd')
      toast.error('Coś poszło nie tak')
    }
  }

  if (isLoading) return <Spinner />

  return (
    <main className="space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-bold">Panel Administracyjny</h1>
      </header>

      <div className="flex items-center gap-3">
        <Field>
          <FieldLabel>Panel Lewy</FieldLabel>
          <FieldContent>
            <Select
              value={leftContentType}
              onValueChange={setLeftContentType}
              disabled={isMutating}
            >
              <SelectTrigger className="w-50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectItem value="none">Brak</SelectItem>
                <SelectItem value="announcement">Ogłoszenia</SelectItem>
                <SelectItem value="gallery">Galeria</SelectItem>
                <SelectItem value="substitutions">Zastępstwa</SelectItem>
                <SelectItem value="iframe">Iframe</SelectItem>
              </SelectContent>
            </Select>
          </FieldContent>
        </Field>

        <Field>
          <FieldLabel>Panel Centralny</FieldLabel>
          <FieldContent>
            <Select
              value={centerContentType}
              onValueChange={setCenterContentType}
              disabled={isMutating}
            >
              <SelectTrigger className="w-50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectItem value="none">Brak</SelectItem>
                <SelectItem value="presentation">Prezentacja</SelectItem>
                <SelectItem value="image">Obraz</SelectItem>
                <SelectItem value="video">Film</SelectItem>
              </SelectContent>
            </Select>
          </FieldContent>
        </Field>

        <Field>
          <FieldLabel>Panel Prawy</FieldLabel>
          <FieldContent>
            <Select
              value={rightContentType}
              onValueChange={setRightContentType}
              disabled={isMutating}
            >
              <SelectTrigger className="w-50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectItem value="none">Brak</SelectItem>
                <SelectItem value="announcement">Ogłoszenia</SelectItem>
                <SelectItem value="gallery">Galeria</SelectItem>
                <SelectItem value="substitutions">Zastępstwa</SelectItem>
                <SelectItem value="iframe">Iframe</SelectItem>
              </SelectContent>
            </Select>
          </FieldContent>
        </Field>

        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>

      <Button onClick={handleSubmit} disabled={isMutating} size="sm">
        {isMutating ? 'Ustawiam...' : 'Ustaw'}
      </Button>
    </main>
  )
}
