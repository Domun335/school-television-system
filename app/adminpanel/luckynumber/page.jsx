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
import { useState } from 'react'
import { toast } from 'sonner'

function LuckyNumberForm({ initialNumber = 0, mutate }) {
  const { trigger, isMutating } = useSWRMutation('/api/display/luckynumber', mutator)
  const [luckyNumber, setLuckyNumber] = useState(initialNumber.toString())
  const [error, setError] = useState(null)

  const handleSubmit = async () => {
    const value = Number(luckyNumber)

    if (value < 0 || value > 99 || Number.isNaN(value)) {
      setError('Wprowadź liczbę w zakresie od 0 do 99')
      return
    }

    const res = await trigger({
      id: undefined,
      data: { luckyNumber: value },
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
    setLuckyNumber(initialNumber.toString())
    setError(null)
  }

  return (
    <>
      <CardContent className="pt-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="luckyNumber" className="text-sm font-medium">
            Szczęśliwy numerek
          </Label>

          <Input
            id="luckyNumber"
            type="number"
            value={luckyNumber}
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
        <Button className="flex-1 gap-2 cursor-pointer" onClick={handleSubmit} disabled={isMutating}>
          {isMutating && <Spinner className="h-4 w-4" />}
          {isMutating ? 'Zapisywanie…' : 'Ustaw'}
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

export default function AdminLuckyNumber() {
  const { data: display, isLoading, mutate } = useSWR('/api/display', fetcher)

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Spinner className="size-10 text-amber-500" />
      </div>
    )
  }

  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4">
      <Card className="w-full max-w-md rounded-2xl shadow-lg border">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-semibold">Szczęśliwy Numerek</CardTitle>
          <CardDescription className="text-sm">
            Wpisz liczbę w zakresie od <b>0</b> do <b>99</b>. Po zatwierdzeniu zmian,
            numer na tablicy zostanie zaktualizowany natychmiast.
          </CardDescription>
        </CardHeader>

        <LuckyNumberForm
          key={display?.luckyNumber}
          initialNumber={display?.luckyNumber ?? 0}
          mutate={mutate}
        />
      </Card>
    </main>
  )
}
