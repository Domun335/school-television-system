'use client'

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import AdminErrorState from '@/components/admin/AdminErrorState'

import useSWRMutation from 'swr/mutation'
import useSWR from 'swr'

import { mutator, fetcher } from '@/lib/helpers'
import { useState } from 'react'
import { CalendarClock, Dices, PowerOff, Save } from 'lucide-react'
import { toast } from 'sonner'

const DEFAULT_MAX_DRAW = 35
const MAX_DRAW_STORAGE_KEY = 'school-tv-lucky-max'

function getInitialMaxDraw() {
  if (typeof window === 'undefined') return DEFAULT_MAX_DRAW
  try {
    const saved = window.localStorage.getItem(MAX_DRAW_STORAGE_KEY)
    const parsed = parseInt(saved || '', 10)
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 99) {
      return parsed
    }
  } catch {
    // Ignore storage access errors in restricted browsers
  }
  return DEFAULT_MAX_DRAW
}

function LuckyNumberForm({ initialNumber = 0, mutate }) {
  const { trigger, isMutating } = useSWRMutation('/api/display/luckynumber', mutator)
  const [luckyNumber, setLuckyNumber] = useState(initialNumber.toString())
  const [maxDraw, setMaxDraw] = useState(getInitialMaxDraw)
  const [error, setError] = useState(null)

  const submitValue = async (value, successMsg) => {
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
      setError(resData?.message || 'Nie udało się zapisać numerka')
      return
    }

    toast.success(successMsg || resData.message)
    setLuckyNumber(value.toString())
    setError(null)
    await mutate()
  }

  const handleSubmit = async () => {
    await submitValue(Number(luckyNumber))
  }

  const handleDisable = async () => {
    await submitValue(0, 'Wyłączono szczęśliwy numerek na ekranie TV')
  }

  const handleRandomDraw = () => {
    const safeMax = Math.max(1, Math.min(99, parseInt(String(maxDraw), 10) || DEFAULT_MAX_DRAW))
    const current = Number(luckyNumber)
    let next = Math.floor(Math.random() * safeMax) + 1
    if (safeMax > 1 && next === current) {
      next = (next % safeMax) + 1
    }
    setLuckyNumber(next.toString())
    setError(null)
  }

  const handleMaxDrawChange = (raw) => {
    const parsed = parseInt(raw, 10)
    if (!Number.isFinite(parsed)) {
      setMaxDraw(raw)
      return
    }
    const clamped = Math.max(1, Math.min(99, parsed))
    setMaxDraw(clamped)
    try {
      window.localStorage.setItem(MAX_DRAW_STORAGE_KEY, String(clamped))
    } catch {
      // Ignore storage access errors
    }
  }

  const restoreData = () => {
    setLuckyNumber(initialNumber.toString())
    setError(null)
  }

  return (
    <>
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="luckyNumber" className="text-sm font-medium">
            Aktualny numer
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
            className="h-14 font-mono text-3xl font-extrabold text-center tabular-nums"
          />

          <p className="text-xs text-muted-foreground">
            Wpisz <b>0</b>, aby ukryć numerek na ekranie telewizora (pokaże się „—”).
          </p>

          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>

        <div className="rounded-xl border bg-muted/30 p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="maxDraw" className="text-xs font-medium text-muted-foreground">
              Zakres losowania (1 – max)
            </Label>
            <Input
              id="maxDraw"
              type="number"
              min={1}
              max={99}
              value={maxDraw}
              onChange={(e) => handleMaxDrawChange(e.target.value)}
              disabled={isMutating}
              className="w-20 h-8 text-center text-sm font-mono font-semibold"
            />
          </div>

          <Button
            type="button"
            variant="secondary"
            onClick={handleRandomDraw}
            disabled={isMutating}
            className="w-full cursor-pointer"
          >
            <Dices data-icon="inline-start" className="text-brand" />
            Wylosuj numerek
          </Button>
        </div>
      </CardContent>

      <CardFooter className="flex flex-col gap-2.5">
        <div className="flex gap-3 w-full">
          <Button className="flex-1 cursor-pointer" onClick={handleSubmit} disabled={isMutating}>
            {isMutating && <Spinner data-icon="inline-start" />}
            {isMutating ? 'Zapisywanie…' : 'Zapisz numerek'}
          </Button>

          <Button
            variant="outline"
            className="cursor-pointer"
            onClick={restoreData}
            disabled={isMutating}
          >
            Cofnij
          </Button>
        </div>

        <Button
          type="button"
          variant="ghost"
          onClick={handleDisable}
          disabled={isMutating || Number(initialNumber) === 0}
          className="w-full text-muted-foreground hover:text-destructive cursor-pointer"
        >
          <PowerOff data-icon="inline-start" />
          Wyłącz numerek (brak na ekranie)
        </Button>
      </CardFooter>
    </>
  )
}

function AutoDrawCard({ display, mutate }) {
  const [enabled, setEnabled] = useState(Boolean(display?.autoLuckyNumber))
  const [drawTime, setDrawTime] = useState(display?.autoLuckyNumberTime || '07:30')
  const [maxNum, setMaxNum] = useState(String(display?.autoLuckyNumberMax ?? 35))
  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async () => {
    const parsedMax = Math.max(1, Math.min(99, parseInt(maxNum, 10) || 35))
    setIsSaving(true)
    try {
      const res = await fetch('/api/display', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          autoLuckyNumber: enabled,
          autoLuckyNumberTime: drawTime,
          autoLuckyNumberMax: parsedMax,
        }),
      })
      const resData = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast.error(resData?.message || 'Nie udało się zapisać ustawień automatu')
        return
      }
      setMaxNum(String(parsedMax))
      toast.success('Zapisano ustawienia automatycznego losowania')
      await mutate()
    } catch {
      toast.error('Błąd połączenia z serwerem')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card className="flex flex-col justify-between">
      <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
        <div className="flex flex-col gap-1">
          <CardTitle className="text-base flex items-center gap-2">
            <CalendarClock className="size-4 text-brand" />
            Automatyczne losowanie (pn–pt)
          </CardTitle>
          <CardDescription>
            System sam wylosuje nowy numer rano w dni robocze. Ręczna zmiana w danym dniu nie
            zostanie nadpisana.
          </CardDescription>
        </div>
        <Switch
          checked={enabled}
          onCheckedChange={setEnabled}
          disabled={isSaving}
          aria-label="Włącz lub wyłącz automatyczne losowanie szczęśliwego numerka"
        />
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="autoDrawTime" className="text-xs font-medium">
              Godzina losowania
            </Label>
            <Input
              id="autoDrawTime"
              type="time"
              value={drawTime}
              onChange={(e) => setDrawTime(e.target.value)}
              disabled={isSaving || !enabled}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="autoDrawMax" className="text-xs font-medium">
              Maksymalny numer (1–99)
            </Label>
            <Input
              id="autoDrawMax"
              type="number"
              min={1}
              max={99}
              value={maxNum}
              onChange={(e) => setMaxNum(e.target.value)}
              disabled={isSaving || !enabled}
              className="font-mono"
            />
          </div>
        </div>

        <div className="rounded-lg border bg-muted/30 px-3.5 py-2.5 flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Status:</span>
          <Badge variant={enabled ? 'default' : 'secondary'}>
            {enabled ? `Codziennie o ${drawTime}` : 'Wyłączone'}
          </Badge>
        </div>

        {display?.autoLuckyNumberLastDate && (
          <p className="text-xs text-muted-foreground">
            Ostatnie ustawienie / losowanie:{' '}
            <span className="font-mono text-foreground">{display.autoLuckyNumberLastDate}</span>
          </p>
        )}
      </CardContent>

      <CardFooter>
        <Button onClick={handleSave} disabled={isSaving} className="w-full cursor-pointer">
          {isSaving ? <Spinner data-icon="inline-start" /> : <Save data-icon="inline-start" />}
          {isSaving ? 'Zapisywanie...' : 'Zapisz ustawienia automatu'}
        </Button>
      </CardFooter>
    </Card>
  )
}

export default function AdminLuckyNumber() {
  const { data: display, error, isLoading, mutate } = useSWR('/api/display', fetcher)

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Spinner className="size-8 text-brand" />
      </div>
    )
  }

  if (error) {
    return (
      <AdminErrorState
        title="Nie udało się pobrać szczęśliwego numerka"
        onRetry={() => mutate()}
      />
    )
  }

  return (
    <main className="w-full flex flex-col gap-6 pb-12">
      <AdminPageHeader
        title="Szczęśliwy numerek"
        description="Ustaw ręcznie, wylosuj albo włącz automatyczne codzienne losowanie na ekranach TV."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Wybór numerka</CardTitle>
            <CardDescription>
              Możesz wpisać numer ręcznie albo skorzystać z losowania.
            </CardDescription>
          </CardHeader>

          <LuckyNumberForm
            key={display?.luckyNumber}
            initialNumber={display?.luckyNumber ?? 0}
            mutate={mutate}
          />
        </Card>

        <AutoDrawCard
          key={`${display?.autoLuckyNumber}-${display?.autoLuckyNumberTime}-${display?.autoLuckyNumberMax}-${display?.autoLuckyNumberLastDate}`}
          display={display}
          mutate={mutate}
        />
      </div>
    </main>
  )
}
