'use client'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'

import Display from '@/components/display/display'
import { mutator, fetcher } from '@/lib/helpers'
import { useState, useEffect } from 'react'
import useSWRMutation from 'swr/mutation'
import { toast } from 'sonner'
import useSWR from 'swr'

export default function AdminPanel() {
  const { data: display, isLoading, mutate } = useSWR('/api/display', fetcher)
  const { trigger, isMutating } = useSWRMutation(
    '/api/display/additionalContentType',
    mutator,
  )

  const [additionalContentType, setAdditionalContentType] = useState('none')
  const [error, setError] = useState(null)

  useEffect(() => {
    if (display?.additionalContentType) {
      setAdditionalContentType(display.additionalContentType)
    }
  }, [display])

  const handleSubmit = async () => {
    try {
      const res = await trigger({
        id: undefined,
        data: { additionalContentType },
        method: 'POST',
      })

      if (!res.ok) {
        const resData = await res.json()
        setError(resData?.message || 'Coś poszło nie tak')
        toast.error(resData?.message || 'Błąd ustawiania treści')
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

      <div className="space-y-4">
        <label className="text-sm font-medium">Treść boczna</label>

        <div className="flex items-center gap-3">
          <Select value={additionalContentType} onValueChange={setAdditionalContentType}>
            <SelectTrigger className="w-50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="none">Brak</SelectItem>
              <SelectItem value="announcement">Ogłoszenia</SelectItem>
              <SelectItem value="substitutions">Zastępstwa</SelectItem>
              <SelectItem value="instagram">Instagram</SelectItem>
            </SelectContent>
          </Select>

          <Button onClick={handleSubmit} disabled={isMutating} size="sm">
            {isMutating ? 'Ustawiam...' : 'Ustaw'}
          </Button>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>
    </main>
  )
}
