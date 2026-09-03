'use client'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'

import { mutator, fetcher } from '@/lib/helpers'
import { useState } from 'react'
import useSWRMutation from 'swr/mutation'
import { toast } from 'sonner'
import useSWR from 'swr'
import Link from 'next/link'
import {
  Megaphone,
  CalendarSync,
  Images,
  ScrollText,
  Sparkles,
  Tv,
  ArrowRight,
  Activity,
  PlusCircle,
  Save,
  CheckCircle2,
  MonitorPlay,
  Trash2,
} from 'lucide-react'

export default function AdminPanel() {
  const {
    data: display,
    isLoading: isDisplayLoading,
    mutate: mutateDisplay,
  } = useSWR('/api/display', fetcher)
  const { data: stats, mutate: mutateStats } = useSWR('/api/stats', fetcher, {
    refreshInterval: 15000,
  })
  const { trigger, isMutating } = useSWRMutation('/api/display', mutator)

  const [selectedLeft, setSelectedLeft] = useState(null)
  const [selectedCenter, setSelectedCenter] = useState(null)
  const [selectedRight, setSelectedRight] = useState(null)
  const [selectedShowTicker, setSelectedShowTicker] = useState(null)

  const leftContentType = selectedLeft ?? (display?.leftContentType || 'none')
  const centerContentType = selectedCenter ?? (display?.centerContentType || 'none')
  const rightContentType = selectedRight ?? (display?.rightContentType || 'none')
  const showNewsTicker = selectedShowTicker ?? display?.showNewsTicker ?? true

  const hasChanges =
    (selectedLeft !== null && selectedLeft !== (display?.leftContentType || 'none')) ||
    (selectedCenter !== null && selectedCenter !== (display?.centerContentType || 'none')) ||
    (selectedRight !== null && selectedRight !== (display?.rightContentType || 'none')) ||
    (selectedShowTicker !== null && selectedShowTicker !== (display?.showNewsTicker ?? true))

  const handleSubmit = async () => {
    try {
      const res = await trigger({
        id: undefined,
        data: { leftContentType, centerContentType, rightContentType, showNewsTicker },
        method: 'PATCH',
      })

      if (!res.ok) {
        const resData = await res.json()
        toast.error(resData?.message || 'Błąd serwera przy ustawianiu treści')
        return
      }

      toast.success('Układ ekranu telewizora został zaktualizowany')
      setSelectedLeft(null)
      setSelectedCenter(null)
      setSelectedRight(null)
      setSelectedShowTicker(null)
      await Promise.all([mutateDisplay(), mutateStats()])
    } catch {
      toast.error('Wystąpił nieoczekiwany błąd')
    }
  }

  const [isCleaningLogs, setIsCleaningLogs] = useState(false)

  const handleCleanOldLogs = async () => {
    try {
      setIsCleaningLogs(true)
      const res = await fetch('/api/stats', { method: 'DELETE' })
      const data = await res.json()
      if (res.ok) {
        toast.success(data.message)
        await mutateStats()
      } else {
        toast.error(data?.message || 'Błąd podczas czyszczenia logów')
      }
    } catch {
      toast.error('Błąd połączenia z serwerem')
    } finally {
      setIsCleaningLogs(false)
    }
  }

  if (isDisplayLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Spinner className="size-10 text-amber-500" />
      </div>
    )
  }

  return (
    <main className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Pulpit Główny</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Zarządzaj tablicą informacyjną wyświetlaną na korytarzu szkolnym w czasie rzeczywistym.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <Link href="/adminpanel/announcement" className="block group">
          <Card className="hover:border-amber-500/50 transition-all shadow-xs group-hover:shadow-md">
            <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Ogłoszenia
              </CardTitle>
              <Megaphone className="size-4 text-amber-500" />
            </CardHeader>
            <CardContent className="p-4 pt-1">
              <div className="text-2xl font-bold">{stats?.counts?.announcements ?? '—'}</div>
              <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-1">
                Zarządzaj{' '}
                <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/adminpanel/substitutions" className="block group">
          <Card className="hover:border-amber-500/50 transition-all shadow-xs group-hover:shadow-md">
            <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Zastępstwa
              </CardTitle>
              <CalendarSync className="size-4 text-sky-500" />
            </CardHeader>
            <CardContent className="p-4 pt-1">
              <div className="text-2xl font-bold">{stats?.counts?.substitutions ?? '—'}</div>
              <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-1">
                Zarządzaj{' '}
                <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/adminpanel/gallery" className="block group">
          <Card className="hover:border-amber-500/50 transition-all shadow-xs group-hover:shadow-md">
            <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-xs font-medium text-muted-foreground">Galeria</CardTitle>
              <Images className="size-4 text-emerald-500" />
            </CardHeader>
            <CardContent className="p-4 pt-1">
              <div className="text-2xl font-bold">{stats?.counts?.gallery ?? '—'}</div>
              <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-1">
                Zdjęcia{' '}
                <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/adminpanel/newsticker" className="block group">
          <Card className="hover:border-amber-500/50 transition-all shadow-xs group-hover:shadow-md">
            <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Pasek wiadomości
              </CardTitle>
              <ScrollText className="size-4 text-purple-500" />
            </CardHeader>
            <CardContent className="p-4 pt-1">
              <div className="text-2xl font-bold">{stats?.counts?.ticker ?? '—'}</div>
              <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-1">
                Wpisy{' '}
                <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/adminpanel/luckynumber" className="block group col-span-2 sm:col-span-1">
          <Card className="hover:border-amber-500/50 transition-all shadow-xs group-hover:shadow-md bg-amber-500/5 border-amber-500/30">
            <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-xs font-medium text-amber-600 dark:text-amber-400">
                Szczęśliwy numerek
              </CardTitle>
              <Sparkles className="size-4 text-amber-500" />
            </CardHeader>
            <CardContent className="p-4 pt-1">
              <div className="text-2xl font-bold text-amber-500">
                {stats?.display?.luckyNumber ?? '0'}
              </div>
              <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-1">
                Zmień numer{' '}
                <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>

      <Card className="border shadow-sm">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-xl flex items-center gap-2">
                <Tv className="size-5 text-amber-500" />
                <span>Konfiguracja Układu Ekranu Tablicy</span>
              </CardTitle>
              <CardDescription className="mt-1">
                Wybierz jakie moduły mają być widoczne w lewej, centralnej oraz prawej strefie
                ekranu telewizora.
              </CardDescription>
            </div>

            <Button
              onClick={handleSubmit}
              disabled={isMutating || !hasChanges}
              className="gap-2 cursor-pointer"
            >
              {isMutating ? (
                <Spinner className="size-4" />
              ) : hasChanges ? (
                <Save className="size-4" />
              ) : (
                <CheckCircle2 className="size-4 text-emerald-500" />
              )}
              <span>
                {isMutating ? 'Zapisywanie...' : hasChanges ? 'Zapisz układ' : 'Układ aktualny'}
              </span>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 text-white shadow-inner">
            <div className="text-[11px] font-mono text-gray-500 uppercase tracking-wider mb-3 flex items-center justify-between">
              <span>Symulacja ekranu telewizora 16:9</span>
              <span className="text-amber-400">● Na żywo</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 min-h-36">
              <div className="rounded-lg border border-gray-800 bg-gray-900/60 p-4 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-amber-400/90 tracking-wider">
                    Panel Lewy
                  </span>
                  <p className="text-sm font-semibold mt-1">
                    {leftContentType === 'none' && 'Ukryty (Brak)'}
                    {leftContentType === 'announcement' && 'Ogłoszenia szkolne'}
                    {leftContentType === 'substitutions' && 'Lista zastępstw'}
                    {leftContentType === 'gallery' && 'Galeria zdjęć'}
                    {leftContentType === 'iframe' && 'Własny Iframe'}
                  </p>
                </div>
                <div className="text-xs text-gray-400 mt-2">
                  {leftContentType === 'none' ? 'Przestrzeń zwolniona' : 'Kolumna boczna'}
                </div>
              </div>

              <div className="rounded-lg border-2 border-amber-500/40 bg-gray-900/80 p-4 flex flex-col justify-between shadow-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">
                    Panel Centralny (Główny)
                  </span>
                  <p className="text-sm font-semibold mt-1 text-amber-300">
                    {centerContentType === 'none' && 'Ukryty (Brak)'}
                    {centerContentType === 'presentation' && 'Prezentacja PDF'}
                    {centerContentType === 'image' && 'Obraz na pełnym ekranie'}
                    {centerContentType === 'video' && 'Film wideo w pętli'}
                  </p>
                </div>
                <div className="text-xs text-gray-400 mt-2">
                  Główny obszar prezentacji korytarzowej
                </div>
              </div>

              <div className="rounded-lg border border-gray-800 bg-gray-900/60 p-4 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-amber-400/90 tracking-wider">
                    Panel Prawy
                  </span>
                  <p className="text-sm font-semibold mt-1">
                    {rightContentType === 'none' && 'Ukryty (Brak)'}
                    {rightContentType === 'announcement' && 'Ogłoszenia szkolne'}
                    {rightContentType === 'substitutions' && 'Lista zastępstw'}
                    {rightContentType === 'gallery' && 'Galeria zdjęć'}
                    {rightContentType === 'iframe' && 'Własny Iframe'}
                  </p>
                </div>
                <div className="text-xs text-gray-400 mt-2">
                  {rightContentType === 'none' ? 'Przestrzeń zwolniona' : 'Kolumna boczna'}
                </div>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-gray-800/80 flex items-center justify-between text-xs text-gray-400 px-1">
              <span className="truncate flex items-center gap-1.5">
                Pasek informacyjny:
                <span
                  className={
                    showNewsTicker ? 'text-emerald-400 font-semibold' : 'text-gray-500 line-through'
                  }
                >
                  {showNewsTicker
                    ? `Włączony (${stats?.counts?.ticker || 0} wiadomości)`
                    : 'Wyłączony (Ukryty)'}
                </span>
              </span>
              <span className="font-semibold text-amber-400">
                Szczęśliwy numerek: {stats?.display?.luckyNumber ?? 0}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Lewa strona tablicy</label>
              <Select value={leftContentType} onValueChange={setSelectedLeft} disabled={isMutating}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectItem value="none">Brak (Wyłączona)</SelectItem>
                  <SelectItem value="announcement">Ogłoszenia</SelectItem>
                  <SelectItem value="gallery">Galeria</SelectItem>
                  <SelectItem value="substitutions">Zastępstwa</SelectItem>
                  <SelectItem value="iframe">Własny Iframe</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-amber-600 dark:text-amber-400">
                Centrum tablicy (Media)
              </label>
              <Select
                value={centerContentType}
                onValueChange={setSelectedCenter}
                disabled={isMutating}
              >
                <SelectTrigger className="w-full border-amber-500/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectItem value="none">Brak (Wyłączone)</SelectItem>
                  <SelectItem value="presentation">Prezentacja PDF</SelectItem>
                  <SelectItem value="image">Obraz</SelectItem>
                  <SelectItem value="video">Film wideo</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Prawa strona tablicy</label>
              <Select
                value={rightContentType}
                onValueChange={setSelectedRight}
                disabled={isMutating}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectItem value="none">Brak (Wyłączona)</SelectItem>
                  <SelectItem value="announcement">Ogłoszenia</SelectItem>
                  <SelectItem value="gallery">Galeria</SelectItem>
                  <SelectItem value="substitutions">Zastępstwa</SelectItem>
                  <SelectItem value="iframe">Własny Iframe</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-muted/30 p-4 rounded-xl border">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500 mt-0.5">
                <Sparkles className="size-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-semibold">Pasek wiadomości (NewsTicker)</h4>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      showNewsTicker
                        ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                        : 'bg-muted text-muted-foreground border border-border'
                    }`}
                  >
                    {showNewsTicker ? 'Włączony' : 'Wyłączony'}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Włącz lub wyłącz przewijany pasek informacyjny u dołu ekranu telewizora.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span className="text-xs font-medium text-muted-foreground">
                {showNewsTicker ? 'Widoczny na tablicy' : 'Ukryty na tablicy'}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={showNewsTicker}
                onClick={() => setSelectedShowTicker(!showNewsTicker)}
                disabled={isMutating}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                  showNewsTicker ? 'bg-amber-500' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block size-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                    showNewsTicker ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="border shadow-xs">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <PlusCircle className="size-4 text-amber-500" />
              <span>Szybkie Akcje</span>
            </CardTitle>
            <CardDescription>Skróty do najczęstszych zadań</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button asChild variant="outline" className="w-full justify-start gap-2 cursor-pointer">
              <Link href="/adminpanel/announcement">
                <Megaphone className="size-4 text-amber-500" />
                <span>Dodaj nowe ogłoszenie</span>
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start gap-2 cursor-pointer">
              <Link href="/adminpanel/substitutions">
                <CalendarSync className="size-4 text-sky-500" />
                <span>Wprowadź zastępstwo lekcyjne</span>
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start gap-2 cursor-pointer">
              <Link href="/adminpanel/centerContent">
                <MonitorPlay className="size-4 text-emerald-500" />
                <span>Wgraj prezentację / wideo</span>
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start gap-2 cursor-pointer">
              <Link href="/adminpanel/luckynumber">
                <Sparkles className="size-4 text-purple-500" />
                <span>Zmień szczęśliwy numerek</span>
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border shadow-xs lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-3 gap-3">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="size-4 text-amber-500" />
                <span>Ostatnie Aktywności w Systemie</span>
              </CardTitle>
              <CardDescription className="mt-1">
                Historia ostatnich zmian (automatycznie czyszczona po 2 miesiącach)
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCleanOldLogs}
              disabled={isCleaningLogs}
              className="text-xs gap-1.5 h-8 cursor-pointer shrink-0"
              title="Usuń wpisy starsze niż miesiąc"
            >
              {isCleaningLogs ? (
                <Spinner className="size-3.5" />
              ) : (
                <Trash2 className="size-3.5 text-muted-foreground" />
              )}
              <span>Usuń starsze niż miesiąc</span>
            </Button>
          </CardHeader>
          <CardContent>
            {stats?.recentLogs?.length ? (
              <div className="divide-y divide-border text-sm">
                {stats.recentLogs.map((log) => (
                  <div key={log.id} className="py-2.5 flex items-start justify-between gap-4">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-foreground">
                          {log.userName}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted font-mono uppercase text-muted-foreground">
                          {log.action}
                        </span>
                        <span className="text-xs text-muted-foreground">• {log.resource}</span>
                      </div>
                      <p className="text-xs text-foreground/85">{log.details}</p>
                    </div>
                    <span className="text-[11px] text-muted-foreground whitespace-nowrap">
                      {log.createdAt}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-sm text-muted-foreground">
                Brak zarejestrowanych aktywności.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
