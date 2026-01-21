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

export default function AdminLuckyNumber() {
  const { data: display, isLoading, mutate } = useSWR('/api/display', fetcher)
  const { trigger, isMutating } = useSWRMutation('/api/display/luckynumber', mutator)

  const [luckynumber, setLuckyNumber] = useState('')
  const [error, setError] = useState(null)

  useEffect(() => {
    if (display?.luckynumber !== undefined) {
      setLuckyNumber(display.luckynumber.toString())
    }
  }, [display])

  const handleSubmit = async () => {
    const value = Number(luckynumber)

    const res = await trigger({
      id: undefined,
      data: { luckynumber: value },
      method: 'POST',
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
    if (display?.luckynumber !== undefined) {
      setLuckyNumber(display.luckynumber.toString())
      setError(null)
    }
  }

  if (isLoading) return <Spinner />

  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4">
      <Card className="w-full max-w-md rounded-2xl shadow-lg">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-semibold">Szczęśliwy Numerek</CardTitle>
          <CardDescription className="text-sm">
            Wpisz liczbę w zakresie od <b>0</b> do <b>99</b>. Po zatwierdzeniu zmian,
            numer zostanie zmieniony
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="luckynumber" className="text-sm font-medium">
              Szczęśliwy numerek
            </Label>

            <Input
              id="luckynumber"
              type="number"
              value={luckynumber}
              onChange={(e) => setLuckyNumber(e.target.value)}
              disabled={isMutating}
              aria-invalid={!!error}
              min={0}
              max={99}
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
