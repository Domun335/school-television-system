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
import { Input } from '@/components/ui/input'

import { mutator, fetcher } from '@/lib/helpers'
import { useState, useSyncExternalStore } from 'react'
import useSWRMutation from 'swr/mutation'
import { toast } from 'sonner'
import useSWR from 'swr'
import {
  Megaphone,
  CalendarSync,
  Images,
  ScrollText,
  Sparkles,
  Tv,
  Save,
  Palette,
  CloudSun,
  CalendarClock,
  Wind,
  Clock,
} from 'lucide-react'
import CityWeatherSelector from '@/components/admin/CityWeatherSelector'

const themeOptions = [
  { id: 'amber', name: 'Złoty Bursztyn', bg: 'bg-[#ffc020]', border: 'border-yellow-400' },
  { id: 'blue', name: 'Szafirowy Błękit', bg: 'bg-blue-500', border: 'border-blue-400' },
  { id: 'emerald', name: 'Szmaragdowa Zieleń', bg: 'bg-emerald-500', border: 'border-emerald-400' },
  { id: 'rose', name: 'Rubinowa Czerwień', bg: 'bg-rose-500', border: 'border-rose-400' },
  { id: 'violet', name: 'Głęboki Fiolet', bg: 'bg-violet-500', border: 'border-violet-400' },
  { id: 'cyan', name: 'Morski Cyjan', bg: 'bg-cyan-500', border: 'border-cyan-400' },
  {
    id: 'orange',
    name: 'Energetyczny Pomarańcz',
    bg: 'bg-orange-500',
    border: 'border-orange-400',
  },
]

const DEFAULT_DISPLAY_CONFIG = {
  leftContentType: 'none',
  centerContentType: 'none',
  rightContentType: 'none',
  showNewsTicker: true,
  colorTheme: 'amber',
  weatherCity: 'Warszawa',
  weatherLat: 52.23,
  weatherLon: 21.01,
  showWeather: true,
  countdownTitle: '',
  countdownDate: '',
  showCountdown: false,
  countdownAutoHide: false,
  countdownHideAfterDays: 1,
}

const emptySubscribe = () => () => {}

function CountdownBadgePreview({
  targetDate,
  title,
  active,
  autoHide = false,
  hideAfterDays = 1,
  showWeather = true,
}) {
  const now = useSyncExternalStore(
    emptySubscribe,
    () => Date.now(),
    () => null,
  )

  if (!active || !targetDate || !now) {
    if (showWeather) {
      return (
        <span className="text-xs text-brand/80 italic flex items-center gap-1.5">
          <Wind className="size-3.5" /> Na pasku TV: wiatr i wilgotność
        </span>
      )
    }
    return <span className="text-xs text-gray-500 italic">Licznik wyłączony</span>
  }

  const parts = targetDate.split('-').map(Number)
  if (parts.length !== 3 || parts.some(isNaN)) {
    return <span className="text-xs text-gray-500 italic">Nieprawidłowa data</span>
  }
  const [y, m, d] = parts
  const targetStart = new Date(y, m - 1, d, 0, 0, 0).getTime()
  const targetEnd = new Date(y, m - 1, d, 23, 59, 59, 999).getTime()

  if (autoHide) {
    const daysAllowed = Math.max(0, Number(hideAfterDays ?? 1))
    const expiration = new Date(y, m - 1, d + daysAllowed, 23, 59, 59, 999).getTime()
    if (now > expiration) {
      return (
        <span className="text-xs text-amber-500/90 italic flex items-center gap-1.5">
          <Clock className="size-3.5" /> Zakończone (wygasł po {daysAllowed}{' '}
          {daysAllowed === 1 ? 'dniu' : 'dniach'}) – na TV: wiatr/wilgotność
        </span>
      )
    }
  }

  const diff = targetStart - now
  const days = diff > 0 ? Math.ceil(diff / (1000 * 60 * 60 * 24)) : 0
  const isToday = now >= targetStart && now <= targetEnd

  return (
    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand/15 border border-brand/35 text-brand text-xs font-bold shadow-xs">
      <CalendarClock className="size-3.5 text-brand" />
      <span>
        {title ? `${title}: ` : ''}
        <strong className="text-white">
          {isToday ? 'To już dzisiaj!' : days > 0 ? `${days} dni` : 'To już dzisiaj!'}
        </strong>
      </span>
    </div>
  )
}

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
  const [selectedTheme, setSelectedTheme] = useState(null)

  const [selectedWeatherCity, setSelectedWeatherCity] = useState(null)
  const [selectedWeatherLat, setSelectedWeatherLat] = useState(null)
  const [selectedWeatherLon, setSelectedWeatherLon] = useState(null)
  const [selectedShowWeather, setSelectedShowWeather] = useState(null)

  const [selectedCountdownTitle, setSelectedCountdownTitle] = useState(null)
  const [selectedCountdownDate, setSelectedCountdownDate] = useState(null)
  const [selectedShowCountdown, setSelectedShowCountdown] = useState(null)
  const [selectedCountdownAutoHide, setSelectedCountdownAutoHide] = useState(null)
  const [selectedCountdownHideAfterDays, setSelectedCountdownHideAfterDays] = useState(null)

  const leftContentType = selectedLeft ?? (display?.leftContentType || DEFAULT_DISPLAY_CONFIG.leftContentType)
  const centerContentType = selectedCenter ?? (display?.centerContentType || DEFAULT_DISPLAY_CONFIG.centerContentType)
  const rightContentType = selectedRight ?? (display?.rightContentType || DEFAULT_DISPLAY_CONFIG.rightContentType)
  const showNewsTicker = selectedShowTicker ?? display?.showNewsTicker ?? DEFAULT_DISPLAY_CONFIG.showNewsTicker
  const colorTheme = selectedTheme ?? (display?.colorTheme || DEFAULT_DISPLAY_CONFIG.colorTheme)

  const weatherCity = selectedWeatherCity ?? (display?.weatherCity || DEFAULT_DISPLAY_CONFIG.weatherCity)
  const weatherLat = selectedWeatherLat ?? display?.weatherLat ?? DEFAULT_DISPLAY_CONFIG.weatherLat
  const weatherLon = selectedWeatherLon ?? display?.weatherLon ?? DEFAULT_DISPLAY_CONFIG.weatherLon
  const showWeather = selectedShowWeather ?? display?.showWeather ?? DEFAULT_DISPLAY_CONFIG.showWeather

  const countdownTitle = selectedCountdownTitle ?? (display?.countdownTitle || DEFAULT_DISPLAY_CONFIG.countdownTitle)
  const countdownDate = selectedCountdownDate ?? (display?.countdownDate || DEFAULT_DISPLAY_CONFIG.countdownDate)
  const showCountdown = selectedShowCountdown ?? display?.showCountdown ?? DEFAULT_DISPLAY_CONFIG.showCountdown
  const countdownAutoHide =
    selectedCountdownAutoHide ?? display?.countdownAutoHide ?? DEFAULT_DISPLAY_CONFIG.countdownAutoHide
  const countdownHideAfterDays =
    selectedCountdownHideAfterDays ??
    display?.countdownHideAfterDays ??
    DEFAULT_DISPLAY_CONFIG.countdownHideAfterDays

  const hasChanges =
    (selectedLeft !== null && selectedLeft !== (display?.leftContentType || DEFAULT_DISPLAY_CONFIG.leftContentType)) ||
    (selectedCenter !== null && selectedCenter !== (display?.centerContentType || DEFAULT_DISPLAY_CONFIG.centerContentType)) ||
    (selectedRight !== null && selectedRight !== (display?.rightContentType || DEFAULT_DISPLAY_CONFIG.rightContentType)) ||
    (selectedShowTicker !== null && selectedShowTicker !== (display?.showNewsTicker ?? DEFAULT_DISPLAY_CONFIG.showNewsTicker)) ||
    (selectedTheme !== null && selectedTheme !== (display?.colorTheme || DEFAULT_DISPLAY_CONFIG.colorTheme)) ||
    (selectedWeatherCity !== null && selectedWeatherCity !== (display?.weatherCity || DEFAULT_DISPLAY_CONFIG.weatherCity)) ||
    (selectedWeatherLat !== null && selectedWeatherLat !== (display?.weatherLat ?? DEFAULT_DISPLAY_CONFIG.weatherLat)) ||
    (selectedWeatherLon !== null && selectedWeatherLon !== (display?.weatherLon ?? DEFAULT_DISPLAY_CONFIG.weatherLon)) ||
    (selectedShowWeather !== null && selectedShowWeather !== (display?.showWeather ?? DEFAULT_DISPLAY_CONFIG.showWeather)) ||
    (selectedCountdownTitle !== null && selectedCountdownTitle !== (display?.countdownTitle || DEFAULT_DISPLAY_CONFIG.countdownTitle)) ||
    (selectedCountdownDate !== null && selectedCountdownDate !== (display?.countdownDate || DEFAULT_DISPLAY_CONFIG.countdownDate)) ||
    (selectedShowCountdown !== null && selectedShowCountdown !== (display?.showCountdown ?? DEFAULT_DISPLAY_CONFIG.showCountdown)) ||
    (selectedCountdownAutoHide !== null &&
      selectedCountdownAutoHide !== (display?.countdownAutoHide ?? DEFAULT_DISPLAY_CONFIG.countdownAutoHide)) ||
    (selectedCountdownHideAfterDays !== null &&
      selectedCountdownHideAfterDays !==
        (display?.countdownHideAfterDays ?? DEFAULT_DISPLAY_CONFIG.countdownHideAfterDays))

  const handleSelectCity = ({ city: newCity, lat: newLat, lon: newLon }) => {
    setSelectedWeatherCity(newCity)
    setSelectedWeatherLat(newLat)
    setSelectedWeatherLon(newLon)
  }

  const handleSubmit = async () => {
    try {
      const res = await trigger({
        id: undefined,
        data: {
          leftContentType,
          centerContentType,
          rightContentType,
          showNewsTicker,
          colorTheme,
          weatherCity,
          weatherLat,
          weatherLon,
          showWeather,
          countdownTitle,
          countdownDate,
          showCountdown,
          countdownAutoHide,
          countdownHideAfterDays,
        },
        method: 'PATCH',
      })

      if (!res.ok) {
        const resData = await res.json()
        toast.error(resData?.message || 'Błąd serwera przy ustawianiu treści')
        return
      }

      toast.success('Konfiguracja ekranu telewizora została zaktualizowana')
      setSelectedLeft(null)
      setSelectedCenter(null)
      setSelectedRight(null)
      setSelectedShowTicker(null)
      setSelectedTheme(null)
      setSelectedWeatherCity(null)
      setSelectedWeatherLat(null)
      setSelectedWeatherLon(null)
      setSelectedShowWeather(null)
      setSelectedCountdownTitle(null)
      setSelectedCountdownDate(null)
      setSelectedShowCountdown(null)
      setSelectedCountdownAutoHide(null)
      setSelectedCountdownHideAfterDays(null)
      await Promise.all([mutateDisplay(), mutateStats()])
    } catch {
      toast.error('Wystąpił nieoczekiwany błąd')
    }
  }

  if (isDisplayLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Spinner className="size-10 text-brand" />
      </div>
    )
  }

  return (
    <main className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Pulpit Główny</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Zarządzaj układem tablicy TV, motywem, pogodą i dodatkami.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {hasChanges && (
            <span className="text-xs font-semibold text-amber-500 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20 animate-pulse">
              Niezapisane zmiany
            </span>
          )}
          <Button
            onClick={handleSubmit}
            disabled={!hasChanges || isMutating}
            className="gap-2 cursor-pointer"
          >
            {isMutating ? <Spinner className="size-4" /> : <Save className="size-4" />}
            <span>{isMutating ? 'Zapisywanie...' : 'Zapisz Konfigurację'}</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Ogłoszenia TV
            </CardTitle>
            <Megaphone className="size-4 text-brand" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.counts?.announcements ?? 0}</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Widoczne w panelu bocznym</p>
          </CardContent>
        </Card>

        <Card className="border shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Zastępstwa
            </CardTitle>
            <CalendarSync className="size-4 text-sky-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.counts?.substitutions ?? 0}</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Aktywne lekcje i sale</p>
          </CardContent>
        </Card>

        <Card className="border shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Galeria Zdjęć
            </CardTitle>
            <Images className="size-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.counts?.gallery ?? 0}</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Zdjęcia w karuzeli</p>
          </CardContent>
        </Card>

        <Card className="border shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Pasek Informacyjny
            </CardTitle>
            <ScrollText className="size-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.counts?.ticker ?? 0}</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Wiadomości ticker</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border shadow-xs">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Tv className="size-5 text-brand" />
            <span>Układ Ekranu Telewizora i Kolorystyka</span>
          </CardTitle>
          <CardDescription>
            Skonfiguruj układ kolumn, zawartość dolnego paska oraz wiodący motyw kolorystyczny
            tablicy i panelu.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div
            data-theme={colorTheme}
            className="p-3.5 rounded-xl border border-gray-800 bg-gray-950 text-white shadow-inner flex flex-col justify-between h-52 select-none overflow-hidden"
          >
            <div className="flex items-center justify-between text-xs text-gray-400 pb-2 border-b border-gray-800/80">
              <span className="font-semibold text-gray-300 flex items-center gap-1.5 text-[11px]">
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                Symulacja na żywo (TV 16:9)
              </span>
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-gray-500 font-mono hidden sm:inline">
                  1920 × 1080 Full HD
                </span>
                <span className="font-mono text-[11px] text-brand uppercase font-bold">
                  Motyw: {colorTheme}
                </span>
              </div>
            </div>

            <div className="flex-1 flex items-stretch gap-2.5 my-2 min-h-0 overflow-hidden">
              <div
                className={`w-[28%] shrink-0 rounded-lg border p-2.5 flex flex-col justify-between transition-all duration-300 overflow-hidden ${
                  leftContentType !== 'none'
                    ? 'border-brand/70 bg-brand/15 text-white'
                    : 'border-dashed border-gray-800 bg-gray-900/40 text-gray-500'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider block text-gray-400 truncate">
                      Lewa kolumna
                    </span>
                    {leftContentType !== 'none' && (
                      <span className="size-1.5 rounded-full bg-brand shrink-0" />
                    )}
                  </div>
                  <p className="text-xs sm:text-sm font-semibold mt-0.5 truncate">
                    {leftContentType === 'none' && 'Brak (Wyłączona)'}
                    {leftContentType === 'announcement' && 'Ogłoszenia'}
                    {leftContentType === 'substitutions' && 'Zastępstwa'}
                    {leftContentType === 'gallery' && 'Galeria'}
                    {leftContentType === 'iframe' && 'Własny Iframe'}
                  </p>
                </div>
                <div className="text-[10px] text-gray-400 truncate">
                  {leftContentType === 'none' ? 'Ukryta na ekranie TV' : 'Aktywny panel boczny'}
                </div>
              </div>

              <div
                className={`flex-1 min-w-0 rounded-lg border p-2.5 sm:p-3 flex flex-col justify-between transition-all duration-300 overflow-hidden ${
                  centerContentType !== 'none'
                    ? 'border-brand/80 bg-brand/15 text-white'
                    : 'border-dashed border-gray-800 bg-gray-900/40 text-gray-500'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand truncate">
                      Centrum tablicy
                    </span>
                    <span className="text-[9px] bg-brand text-gray-950 font-bold px-1.5 py-0.5 rounded-full shrink-0">
                      Główny
                    </span>
                  </div>
                  <p className="text-sm sm:text-base font-bold mt-1 text-gray-100 truncate">
                    {centerContentType === 'none' && 'Ukryte (Pusty obszar)'}
                    {centerContentType === 'presentation' && 'Prezentacja PDF (Slajder)'}
                    {centerContentType === 'image' && 'Pojedynczy plakat / Obraz'}
                    {centerContentType === 'video' && 'Odtwarzacz wideo w pętli'}
                  </p>
                </div>
                <div className="text-[10px] text-gray-400 flex items-center justify-between mt-2">
                  <span className="truncate">Automatyczne skalowanie szerokości</span>
                  <span className="text-brand font-medium shrink-0 ml-2">Obszar Media</span>
                </div>
              </div>

              <div
                className={`w-[28%] shrink-0 rounded-lg border p-2.5 flex flex-col justify-between transition-all duration-300 overflow-hidden ${
                  rightContentType !== 'none'
                    ? 'border-brand/70 bg-brand/15 text-white'
                    : 'border-dashed border-gray-800 bg-gray-900/40 text-gray-500'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider block text-gray-400 truncate">
                      Prawa kolumna
                    </span>
                    {rightContentType !== 'none' && (
                      <span className="size-1.5 rounded-full bg-brand shrink-0" />
                    )}
                  </div>
                  <p className="text-xs sm:text-sm font-semibold mt-0.5 truncate">
                    {rightContentType === 'none' && 'Brak (Wyłączona)'}
                    {rightContentType === 'announcement' && 'Ogłoszenia'}
                    {rightContentType === 'substitutions' && 'Zastępstwa'}
                    {rightContentType === 'gallery' && 'Galeria'}
                    {rightContentType === 'iframe' && 'Własny Iframe'}
                  </p>
                </div>
                <div className="text-[10px] text-gray-400 truncate">
                  {rightContentType === 'none' ? 'Ukryta na ekranie TV' : 'Aktywny panel boczny'}
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-gray-800/80 flex items-center justify-between text-xs text-gray-400 px-1">
              <span className="truncate flex items-center gap-1.5 text-[11px]">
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
              <span className="font-semibold text-brand text-[11px] shrink-0 ml-2">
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
              <label className="text-sm font-medium text-brand">Centrum tablicy (Media)</label>
              <Select
                value={centerContentType}
                onValueChange={setSelectedCenter}
                disabled={isMutating}
              >
                <SelectTrigger className="w-full border-brand/50">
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
              <div className="p-2 rounded-lg bg-brand-muted text-brand mt-0.5">
                <Sparkles className="size-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-semibold">Pasek wiadomości</h4>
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
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                  showNewsTicker ? 'bg-brand' : 'bg-gray-700'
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

          <div className="pt-4 border-t border-border space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Palette className="size-4 text-brand" />
                <h4 className="text-sm font-semibold">Kolorystyka Tablicy i Panelu</h4>
              </div>
              <span className="text-xs text-muted-foreground">
                Aktywny motyw:{' '}
                <strong className="text-brand capitalize font-semibold">
                  {themeOptions.find((t) => t.id === colorTheme)?.name || colorTheme}
                </strong>
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Wybierz wiodącą paletę kolorów dla ekranu telewizora i panelu administracyjnego.
              Zmiana jest natychmiast widoczna w symulacji oraz w panelu.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5 pt-1">
              {themeOptions.map((theme) => {
                const isSelected = colorTheme === theme.id
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setSelectedTheme(theme.id)}
                    disabled={isMutating}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer gap-2 ${
                      isSelected
                        ? 'border-brand bg-brand-muted/40 shadow-xs ring-2 ring-brand/30'
                        : 'border-border/70 hover:border-border hover:bg-muted/50'
                    }`}
                  >
                    <span
                      className={`size-6 rounded-full shadow-xs ${theme.bg} ${theme.border} border`}
                    />
                    <span className="text-xs font-medium leading-tight">{theme.name}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <CloudSun className="size-5 text-amber-500" />
                <span>Pogoda na Żywo (Open-Meteo)</span>
              </CardTitle>
              <CardDescription className="mt-1">
                Aktualna temperatura i ikona stanu pogody wyświetlana w pasku TV (InfoBar).
              </CardDescription>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={showWeather}
              onClick={() => setSelectedShowWeather(!showWeather)}
              disabled={isMutating}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                showWeather ? 'bg-brand' : 'bg-gray-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block size-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                  showWeather ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </CardHeader>

          <CardContent className="space-y-4">
            <CityWeatherSelector
              city={weatherCity}
              lat={weatherLat}
              lon={weatherLon}
              disabled={isMutating || !showWeather}
              onSelectCity={handleSelectCity}
              onChangeCity={setSelectedWeatherCity}
              onChangeLat={setSelectedWeatherLat}
              onChangeLon={setSelectedWeatherLon}
            />

            <p className="text-[11px] text-muted-foreground">
              Darmowe API Open-Meteo bez klucza z automatycznym buforowaniem na serwerze (10 min).
            </p>
          </CardContent>
        </Card>

        <Card className="border shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <CalendarClock className="size-5 text-brand" />
                <span>Licznik do Wydarzenia (InfoBar)</span>
              </CardTitle>
              <CardDescription className="mt-1">
                Eleganckie odliczanie do ferii, wakacji lub egzaminów. Gdy licznik jest wyłączony,
                w jego miejscu na pasku TV wyświetlane są parametry wiatru i wilgotności.
              </CardDescription>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={showCountdown}
              onClick={() => setSelectedShowCountdown(!showCountdown)}
              disabled={isMutating}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                showCountdown ? 'bg-brand' : 'bg-gray-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block size-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                  showCountdown ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium">Nazwa wydarzenia</label>
                <Input
                  value={countdownTitle}
                  onChange={(e) => setSelectedCountdownTitle(e.target.value)}
                  disabled={isMutating || !showCountdown}
                  placeholder="np. Do wakacji, Do egzaminu"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">Data docelowa</label>
                <Input
                  type="date"
                  value={countdownDate}
                  onChange={(e) => setSelectedCountdownDate(e.target.value)}
                  disabled={isMutating || !showCountdown}
                />
              </div>
            </div>

            <div className="pt-2 border-t border-border/60 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <Clock className="size-3.5 text-brand" />
                    Automatyczne wyłączenie po wydarzeniu
                  </label>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Wyłącza licznik po upływie określonej liczby dni od daty docelowej.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={countdownAutoHide}
                  onClick={() => setSelectedCountdownAutoHide(!countdownAutoHide)}
                  disabled={isMutating || !showCountdown}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                    countdownAutoHide && showCountdown ? 'bg-brand' : 'bg-gray-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block size-4 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                      countdownAutoHide && showCountdown ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {countdownAutoHide && (
                <div className="flex flex-wrap items-center gap-3 p-2.5 rounded-lg bg-muted/40 border border-border/50 animate-in fade-in duration-200">
                  <span className="text-xs text-muted-foreground shrink-0">
                    Wyłącz po:
                  </span>
                  <div className="flex items-center gap-2 max-w-[140px]">
                    <Input
                      type="number"
                      min="0"
                      max="30"
                      value={countdownHideAfterDays}
                      onChange={(e) =>
                        setSelectedCountdownHideAfterDays(
                          Math.max(0, parseInt(e.target.value, 10) || 0),
                        )
                      }
                      disabled={isMutating || !showCountdown}
                      className="h-8 text-xs font-semibold"
                    />
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {countdownHideAfterDays === 1 ? 'dzień' : 'dni'}
                    </span>
                  </div>
                  <span className="text-[11px] text-muted-foreground/80 italic">
                    {countdownHideAfterDays === 0
                      ? '(znika od razu po dniu wydarzenia)'
                      : `(wyświetla się jeszcze przez ${countdownHideAfterDays} ${
                          countdownHideAfterDays === 1 ? 'dzień' : 'dni'
                        })`}
                  </span>
                </div>
              )}
            </div>

            <div className="p-3 rounded-lg bg-gray-950 border border-gray-800 flex items-center justify-between">
              <span className="text-xs text-gray-400">Podgląd na pasku TV:</span>
              <CountdownBadgePreview
                targetDate={countdownDate}
                title={countdownTitle}
                active={showCountdown}
                autoHide={countdownAutoHide}
                hideAfterDays={countdownHideAfterDays}
                showWeather={showWeather}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
