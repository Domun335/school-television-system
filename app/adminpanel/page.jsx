'use client'

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import { mutator, fetcher } from '@/lib/helpers'
import Link from 'next/link'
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
  Plus,
  Dices,
  RotateCcw,
  AlertTriangle,
  Bell,
  Moon,
} from 'lucide-react'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import AdminErrorState from '@/components/admin/AdminErrorState'
import CityWeatherSelector from '@/components/admin/CityWeatherSelector'
import ScreenLayoutPreview from '@/components/admin/ScreenLayoutPreview'
import SubstitutionCreateSheet from '@/components/crud/SubstitutionCreateSheet'
import AnnouncementCreateSheet from '@/components/crud/AnnouncementCreateSheet'

const themeOptions = [
  { id: 'amber', name: 'Bursztyn', bg: 'bg-[#ffc020]', border: 'border-amber-400' },
  { id: 'blue', name: 'Błękit', bg: 'bg-blue-600', border: 'border-blue-500' },
  { id: 'emerald', name: 'Szmaragd', bg: 'bg-emerald-600', border: 'border-emerald-500' },
  { id: 'rose', name: 'Koral', bg: 'bg-rose-600', border: 'border-rose-500' },
  { id: 'cyan', name: 'Turkus', bg: 'bg-cyan-600', border: 'border-cyan-500' },
  { id: 'orange', name: 'Pomarańcz', bg: 'bg-orange-500', border: 'border-orange-400' },
]

const layoutSelectClassName =
  'w-full whitespace-normal text-left data-[size=default]:h-auto data-[size=default]:min-h-9 ' +
  '*:data-[slot=select-value]:line-clamp-2'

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
  showBellCountdown: true,
  nightModeEnabled: false,
  schoolStartTime: '07:00',
  schoolEndTime: '17:00',
  nightModeWeekends: true,
}

const DEFAULT_MAX_DRAW = 35
const MAX_DRAW_STORAGE_KEY = 'school-tv-lucky-max'

const emptySubscribe = () => () => {}

function getSavedMaxDraw() {
  if (typeof window === 'undefined') return DEFAULT_MAX_DRAW
  try {
    const saved = parseInt(window.localStorage.getItem(MAX_DRAW_STORAGE_KEY) || '', 10)
    if (Number.isFinite(saved) && saved >= 1 && saved <= 99) return saved
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_MAX_DRAW
}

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
        <span className="text-xs text-zinc-400 flex items-center gap-1.5">
          <Wind className="size-3.5 text-brand" /> Na pasku TV: wiatr i wilgotność
        </span>
      )
    }
    return <span className="text-xs text-zinc-500">Licznik wyłączony</span>
  }

  const parts = targetDate.split('-').map(Number)
  if (parts.length !== 3 || parts.some(isNaN)) {
    return <span className="text-xs text-zinc-500">Nieprawidłowa data</span>
  }
  const [y, m, d] = parts
  const targetStart = new Date(y, m - 1, d, 0, 0, 0).getTime()
  const targetEnd = new Date(y, m - 1, d, 23, 59, 59, 999).getTime()

  if (autoHide) {
    const daysAllowed = Math.max(0, Number(hideAfterDays ?? 1))
    const expiration = new Date(y, m - 1, d + daysAllowed, 23, 59, 59, 999).getTime()
    if (now > expiration) {
      return (
        <span className="text-xs text-amber-400 flex items-center gap-1.5">
          <Clock className="size-3.5" /> Zakończone (ukryty po {daysAllowed}{' '}
          {daysAllowed === 1 ? 'dniu' : 'dniach'})
        </span>
      )
    }
  }

  const diff = targetStart - now
  const days = diff > 0 ? Math.ceil(diff / (1000 * 60 * 60 * 24)) : 0
  const isToday = now >= targetStart && now <= targetEnd
  const isPast = now > targetEnd

  return (
    <Badge variant="outline" className="border-brand/40 bg-brand/15 text-brand font-semibold">
      <CalendarClock />
      <span>
        {title ? `${title}: ` : ''}
        <strong className="text-white">
          {isToday ? 'To już dzisiaj!' : isPast ? 'Wydarzenie minęło' : `${days} dni`}
        </strong>
      </span>
    </Badge>
  )
}

export default function AdminPanel() {
  const {
    data: display,
    error: displayError,
    isLoading: isDisplayLoading,
    mutate: mutateDisplay,
  } = useSWR('/api/display', fetcher)
  const { data: stats, mutate: mutateStats } = useSWR('/api/stats', fetcher, {
    refreshInterval: 15000,
  })
  const { trigger, isMutating } = useSWRMutation('/api/display', mutator)
  const { trigger: triggerLucky, isMutating: isDrawingLucky } = useSWRMutation(
    '/api/display/luckynumber',
    mutator,
  )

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
  const [selectedShowBellCountdown, setSelectedShowBellCountdown] = useState(null)
  const [selectedNightModeEnabled, setSelectedNightModeEnabled] = useState(null)
  const [selectedSchoolStartTime, setSelectedSchoolStartTime] = useState(null)
  const [selectedSchoolEndTime, setSelectedSchoolEndTime] = useState(null)
  const [selectedNightModeWeekends, setSelectedNightModeWeekends] = useState(null)

  const [draftUrgentActive, setDraftUrgentActive] = useState(null)
  const [draftUrgentMessage, setDraftUrgentMessage] = useState(null)
  const [draftUrgentMode, setDraftUrgentMode] = useState(null)
  const [isSavingUrgent, setIsSavingUrgent] = useState(false)

  const [subCreateOpen, setSubCreateOpen] = useState(false)
  const [annCreateOpen, setAnnCreateOpen] = useState(false)

  const leftContentType =
    selectedLeft ?? (display?.leftContentType || DEFAULT_DISPLAY_CONFIG.leftContentType)
  const centerContentType =
    selectedCenter ?? (display?.centerContentType || DEFAULT_DISPLAY_CONFIG.centerContentType)
  const rightContentType =
    selectedRight ?? (display?.rightContentType || DEFAULT_DISPLAY_CONFIG.rightContentType)
  const showNewsTicker =
    selectedShowTicker ?? display?.showNewsTicker ?? DEFAULT_DISPLAY_CONFIG.showNewsTicker
  const colorTheme = selectedTheme ?? (display?.colorTheme || DEFAULT_DISPLAY_CONFIG.colorTheme)

  const weatherCity =
    selectedWeatherCity ?? (display?.weatherCity || DEFAULT_DISPLAY_CONFIG.weatherCity)
  const weatherLat =
    selectedWeatherLat ?? display?.weatherLat ?? DEFAULT_DISPLAY_CONFIG.weatherLat
  const weatherLon =
    selectedWeatherLon ?? display?.weatherLon ?? DEFAULT_DISPLAY_CONFIG.weatherLon
  const showWeather =
    selectedShowWeather ?? display?.showWeather ?? DEFAULT_DISPLAY_CONFIG.showWeather

  const countdownTitle =
    selectedCountdownTitle ?? (display?.countdownTitle || DEFAULT_DISPLAY_CONFIG.countdownTitle)
  const countdownDate =
    selectedCountdownDate ?? (display?.countdownDate || DEFAULT_DISPLAY_CONFIG.countdownDate)
  const showCountdown =
    selectedShowCountdown ?? display?.showCountdown ?? DEFAULT_DISPLAY_CONFIG.showCountdown
  const countdownAutoHide =
    selectedCountdownAutoHide ??
    display?.countdownAutoHide ??
    DEFAULT_DISPLAY_CONFIG.countdownAutoHide
  const countdownHideAfterDays =
    selectedCountdownHideAfterDays ??
    display?.countdownHideAfterDays ??
    DEFAULT_DISPLAY_CONFIG.countdownHideAfterDays
  const showBellCountdown =
    selectedShowBellCountdown ??
    display?.showBellCountdown ??
    DEFAULT_DISPLAY_CONFIG.showBellCountdown
  const nightModeEnabled =
    selectedNightModeEnabled ??
    display?.nightModeEnabled ??
    DEFAULT_DISPLAY_CONFIG.nightModeEnabled
  const schoolStartTime =
    selectedSchoolStartTime ??
    (display?.schoolStartTime || DEFAULT_DISPLAY_CONFIG.schoolStartTime)
  const schoolEndTime =
    selectedSchoolEndTime ??
    (display?.schoolEndTime || DEFAULT_DISPLAY_CONFIG.schoolEndTime)
  const nightModeWeekends =
    selectedNightModeWeekends ??
    display?.nightModeWeekends ??
    DEFAULT_DISPLAY_CONFIG.nightModeWeekends

  const urgentActive = draftUrgentActive ?? display?.urgentActive ?? false
  const urgentMessage = draftUrgentMessage ?? display?.urgentMessage ?? ''
  const urgentMode = draftUrgentMode ?? display?.urgentMode ?? 'banner'

  const hasChanges =
    (selectedLeft !== null &&
      selectedLeft !== (display?.leftContentType || DEFAULT_DISPLAY_CONFIG.leftContentType)) ||
    (selectedCenter !== null &&
      selectedCenter !==
        (display?.centerContentType || DEFAULT_DISPLAY_CONFIG.centerContentType)) ||
    (selectedRight !== null &&
      selectedRight !== (display?.rightContentType || DEFAULT_DISPLAY_CONFIG.rightContentType)) ||
    (selectedShowTicker !== null &&
      selectedShowTicker !==
        (display?.showNewsTicker ?? DEFAULT_DISPLAY_CONFIG.showNewsTicker)) ||
    (selectedTheme !== null &&
      selectedTheme !== (display?.colorTheme || DEFAULT_DISPLAY_CONFIG.colorTheme)) ||
    (selectedWeatherCity !== null &&
      selectedWeatherCity !== (display?.weatherCity || DEFAULT_DISPLAY_CONFIG.weatherCity)) ||
    (selectedWeatherLat !== null &&
      selectedWeatherLat !== (display?.weatherLat ?? DEFAULT_DISPLAY_CONFIG.weatherLat)) ||
    (selectedWeatherLon !== null &&
      selectedWeatherLon !== (display?.weatherLon ?? DEFAULT_DISPLAY_CONFIG.weatherLon)) ||
    (selectedShowWeather !== null &&
      selectedShowWeather !== (display?.showWeather ?? DEFAULT_DISPLAY_CONFIG.showWeather)) ||
    (selectedCountdownTitle !== null &&
      selectedCountdownTitle !==
        (display?.countdownTitle || DEFAULT_DISPLAY_CONFIG.countdownTitle)) ||
    (selectedCountdownDate !== null &&
      selectedCountdownDate !==
        (display?.countdownDate || DEFAULT_DISPLAY_CONFIG.countdownDate)) ||
    (selectedShowCountdown !== null &&
      selectedShowCountdown !==
        (display?.showCountdown ?? DEFAULT_DISPLAY_CONFIG.showCountdown)) ||
    (selectedCountdownAutoHide !== null &&
      selectedCountdownAutoHide !==
        (display?.countdownAutoHide ?? DEFAULT_DISPLAY_CONFIG.countdownAutoHide)) ||
    (selectedCountdownHideAfterDays !== null &&
      selectedCountdownHideAfterDays !==
        (display?.countdownHideAfterDays ?? DEFAULT_DISPLAY_CONFIG.countdownHideAfterDays)) ||
    (selectedShowBellCountdown !== null &&
      selectedShowBellCountdown !==
        (display?.showBellCountdown ?? DEFAULT_DISPLAY_CONFIG.showBellCountdown)) ||
    (selectedNightModeEnabled !== null &&
      selectedNightModeEnabled !==
        (display?.nightModeEnabled ?? DEFAULT_DISPLAY_CONFIG.nightModeEnabled)) ||
    (selectedSchoolStartTime !== null &&
      selectedSchoolStartTime !==
        (display?.schoolStartTime || DEFAULT_DISPLAY_CONFIG.schoolStartTime)) ||
    (selectedSchoolEndTime !== null &&
      selectedSchoolEndTime !==
        (display?.schoolEndTime || DEFAULT_DISPLAY_CONFIG.schoolEndTime)) ||
    (selectedNightModeWeekends !== null &&
      selectedNightModeWeekends !==
        (display?.nightModeWeekends ?? DEFAULT_DISPLAY_CONFIG.nightModeWeekends))

  const resetChanges = () => {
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
    setSelectedShowBellCountdown(null)
    setSelectedNightModeEnabled(null)
    setSelectedSchoolStartTime(null)
    setSelectedSchoolEndTime(null)
    setSelectedNightModeWeekends(null)
  }

  const handleSaveUrgent = async (nextActive = urgentActive) => {
    if (nextActive && !urgentMessage.trim()) {
      toast.error('Wpisz treść komunikatu pilnego przed włączeniem')
      return
    }
    setIsSavingUrgent(true)
    try {
      const res = await fetch('/api/display', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          urgentActive: Boolean(nextActive),
          urgentMessage: urgentMessage.trim(),
          urgentMode,
        }),
      })
      const resData = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast.error(resData?.message || 'Nie udało się zapisać komunikatu pilnego')
        return
      }
      toast.success(
        nextActive ? 'Komunikat pilny został wyświetlony na ekranach TV' : 'Komunikat pilny został wyłączony',
      )
      setDraftUrgentActive(null)
      setDraftUrgentMessage(null)
      setDraftUrgentMode(null)
      await mutateDisplay()
    } catch {
      toast.error('Błąd połączenia z serwerem')
    } finally {
      setIsSavingUrgent(false)
    }
  }

  const handleSelectCity = ({ city: newCity, lat: newLat, lon: newLon }) => {
    setSelectedWeatherCity(newCity)
    setSelectedWeatherLat(newLat)
    setSelectedWeatherLon(newLon)
  }

  const handleQuickDrawLucky = async () => {
    const maxDraw = getSavedMaxDraw()
    const current = Number(stats?.display?.luckyNumber ?? display?.luckyNumber ?? 0)
    let next = Math.floor(Math.random() * maxDraw) + 1
    if (maxDraw > 1 && next === current) {
      next = (next % maxDraw) + 1
    }

    try {
      const res = await triggerLucky({
        id: undefined,
        data: { luckyNumber: next },
        method: 'PATCH',
      })
      if (!res.ok) {
        const resData = await res.json().catch(() => ({}))
        toast.error(resData?.message || 'Nie udało się wylosować numerka')
        return
      }
      toast.success(`Wylosowano i zapisano szczęśliwy numerek: ${next}`)
      await Promise.all([mutateDisplay(), mutateStats()])
    } catch {
      toast.error('Błąd połączenia z serwerem')
    }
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
          showBellCountdown,
          nightModeEnabled,
          schoolStartTime,
          schoolEndTime,
          nightModeWeekends,
        },
        method: 'PATCH',
      })

      if (!res.ok) {
        const resData = await res.json()
        toast.error(resData?.message || 'Błąd serwera przy zapisywaniu ustawień')
        return
      }

      toast.success('Ustawienia ekranu telewizora zostały zapisane')
      resetChanges()
      await Promise.all([mutateDisplay(), mutateStats()])
    } catch {
      toast.error('Wystąpił nieoczekiwany błąd')
    }
  }

  if (isDisplayLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Spinner className="size-8 text-brand" />
      </div>
    )
  }

  if (displayError) {
    return (
      <AdminErrorState
        title="Nie udało się wczytać pulpitu"
        onRetry={() => {
          mutateDisplay()
          mutateStats()
        }}
      />
    )
  }

  const luckyNumber = stats?.display?.luckyNumber ?? display?.luckyNumber ?? 0

  return (
    <main
      data-dashboard
      className="flex w-full min-w-0 flex-col gap-3 [&>header]:pb-3
        lg:[@media(min-height:768px)]:gap-4 lg:[@media(min-height:900px)]:gap-5"
    >
      <AdminPageHeader title="Pulpit Główny" />

      <Tabs
        defaultValue="today"
        className="flex min-w-0 flex-col gap-3
          lg:[@media(min-height:768px)]:gap-4 lg:[@media(min-height:900px)]:gap-5"
      >
        <TabsList className="w-fit">
          <TabsTrigger value="today" className="cursor-pointer px-4">
            Na dziś
          </TabsTrigger>
          <TabsTrigger value="appearance" className="cursor-pointer px-4">
            Wygląd i ekran TV
          </TabsTrigger>
        </TabsList>

        <TabsContent
          value="today"
          className="flex flex-col gap-3 [&_[data-slot=card]]:gap-2 [&_[data-slot=card]]:py-3
            lg:[@media(min-height:768px)]:gap-5 lg:[@media(min-height:900px)]:gap-6
            lg:[@media(min-height:768px)]:[&_[data-slot=card]]:gap-3
            lg:[@media(min-height:768px)]:[&_[data-slot=card]]:py-4
            lg:[@media(min-height:900px)]:[&_[data-slot=card]]:py-6"
        >
          <Card className={urgentActive ? 'border-destructive/60 bg-destructive/5' : ''}>
            <CardHeader className="flex flex-row items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertTriangle
                    className={`size-4 ${urgentActive ? 'text-destructive' : 'text-brand'}`}
                  />
                  <span>Komunikat pilny</span>
                  <Badge variant={urgentActive ? 'destructive' : 'secondary'}>
                    {urgentActive ? 'Aktywny na TV' : 'Wyłączony'}
                  </Badge>
                </CardTitle>
                <CardDescription>
                  Natychmiast wyświetla ważną informację na wszystkich ekranach w szkole (np. apel,
                  zmiana długości lekcji).
                </CardDescription>
              </div>
              <Switch
                checked={urgentActive}
                onCheckedChange={setDraftUrgentActive}
                disabled={isSavingUrgent}
                aria-label="Włącz lub wyłącz komunikat pilny"
              />
            </CardHeader>
            <CardContent className="flex flex-col sm:flex-row gap-3">
              <Input
                value={urgentMessage}
                onChange={(e) => setDraftUrgentMessage(e.target.value)}
                placeholder="np. Uwaga! O 11:30 apel na sali gimnastycznej."
                maxLength={300}
                disabled={isSavingUrgent}
                className="flex-1 bg-background"
              />
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  type="button"
                  variant={urgentMode === 'banner' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setDraftUrgentMode('banner')}
                  disabled={isSavingUrgent}
                  className="cursor-pointer"
                >
                  Baner u góry
                </Button>
                <Button
                  type="button"
                  variant={urgentMode === 'fullscreen' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setDraftUrgentMode('fullscreen')}
                  disabled={isSavingUrgent}
                  className="cursor-pointer"
                >
                  Pełny ekran
                </Button>
              </div>
              <Button
                type="button"
                variant={urgentActive ? 'destructive' : 'default'}
                onClick={() => handleSaveUrgent(urgentActive)}
                disabled={isSavingUrgent}
                className="cursor-pointer shrink-0"
              >
                {isSavingUrgent && <Spinner data-icon="inline-start" />}
                {urgentActive ? 'Pokaż na TV' : 'Zapisz'}
              </Button>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">Szybkie akcje na dziś</CardTitle>
                <CardDescription>
                  Najczęściej używane zadania — dostępne jednym kliknięciem.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  onClick={() => setSubCreateOpen(true)}
                  className="h-auto py-2 px-4 justify-start gap-3 cursor-pointer lg:[@media(min-height:900px)]:py-3"
                >
                  <span className="size-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <Plus className="size-4 text-brand" />
                  </span>
                  <span className="text-left">
                    <span className="block text-sm font-semibold">Dodaj zastępstwo</span>
                    <span className="block text-xs text-muted-foreground font-normal">
                      Na dzisiaj lub jutro
                    </span>
                  </span>
                </Button>

                <Button
                  variant="outline"
                  onClick={() => setAnnCreateOpen(true)}
                  className="h-auto py-2 px-4 justify-start gap-3 cursor-pointer lg:[@media(min-height:900px)]:py-3"
                >
                  <span className="size-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <Megaphone className="size-4 text-brand" />
                  </span>
                  <span className="text-left">
                    <span className="block text-sm font-semibold">Dodaj ogłoszenie</span>
                    <span className="block text-xs text-muted-foreground font-normal">
                      Z opcjonalną datą wygaśnięcia
                    </span>
                  </span>
                </Button>

                <Button
                  asChild
                  variant="outline"
                  className="h-auto py-2 px-4 justify-start gap-3 cursor-pointer lg:[@media(min-height:900px)]:py-3"
                >
                  <Link href="/adminpanel/gallery">
                    <span className="size-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <Images className="size-4 text-brand" />
                    </span>
                    <span className="text-left">
                      <span className="block text-sm font-semibold">Dodaj zdjęcie</span>
                      <span className="block text-xs text-muted-foreground font-normal">
                        Do galerii na tablicy
                      </span>
                    </span>
                  </Link>
                </Button>

                <Button
                  asChild
                  variant="outline"
                  className="h-auto py-2 px-4 justify-start gap-3 cursor-pointer lg:[@media(min-height:900px)]:py-3"
                >
                  <Link href="/adminpanel/newsticker">
                    <span className="size-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <ScrollText className="size-4 text-brand" />
                    </span>
                    <span className="text-left">
                      <span className="block text-sm font-semibold">Pasek wiadomości</span>
                      <span className="block text-xs text-muted-foreground font-normal">
                        Krótkie informacje na dole ekranu
                      </span>
                    </span>
                  </Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="flex flex-col justify-between">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Sparkles className="size-4 text-brand" />
                  Szczęśliwy numerek
                </CardTitle>
                <CardDescription>Aktualna wartość na ekranach TV.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <div className="flex items-center justify-center rounded-xl border bg-muted/30 py-3">
                  <span className="font-mono tabular-nums text-5xl font-extrabold text-brand">
                    {luckyNumber > 0 ? luckyNumber : '—'}
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  <Button
                    onClick={handleQuickDrawLucky}
                    disabled={isDrawingLucky}
                    className="w-full cursor-pointer"
                  >
                    {isDrawingLucky ? (
                      <Spinner data-icon="inline-start" />
                    ) : (
                      <Dices data-icon="inline-start" />
                    )}
                    {isDrawingLucky ? 'Zapisywanie...' : 'Wylosuj i zapisz'}
                  </Button>
                  <Button asChild variant="outline" className="w-full cursor-pointer">
                    <Link href="/adminpanel/luckynumber">Zmień ręcznie</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link href="/adminpanel/announcement" className="block group">
              <Card className="transition-colors group-hover:border-foreground/25">
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Ogłoszenia
                  </CardTitle>
                  <Megaphone className="size-4 text-muted-foreground group-hover:text-brand transition-colors" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold tabular-nums">
                    {stats?.counts?.announcements ?? 0}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Zarządzaj wpisami</p>
                </CardContent>
              </Card>
            </Link>

            <Link href="/adminpanel/substitutions" className="block group">
              <Card className="transition-colors group-hover:border-foreground/25">
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Zastępstwa
                  </CardTitle>
                  <CalendarSync className="size-4 text-muted-foreground group-hover:text-brand transition-colors" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold tabular-nums">
                    {stats?.counts?.substitutions ?? 0}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Zarządzaj lekcjami</p>
                </CardContent>
              </Card>
            </Link>

            <Link href="/adminpanel/gallery" className="block group">
              <Card className="transition-colors group-hover:border-foreground/25">
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Galeria
                  </CardTitle>
                  <Images className="size-4 text-muted-foreground group-hover:text-brand transition-colors" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold tabular-nums">
                    {stats?.counts?.gallery ?? 0}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Zarządzaj zdjęciami</p>
                </CardContent>
              </Card>
            </Link>

            <Link href="/adminpanel/newsticker" className="block group">
              <Card className="transition-colors group-hover:border-foreground/25">
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Pasek wiadomości
                  </CardTitle>
                  <ScrollText className="size-4 text-muted-foreground group-hover:text-brand transition-colors" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold tabular-nums">
                    {stats?.counts?.ticker ?? 0}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Zarządzaj paskiem</p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </TabsContent>

        <TabsContent
          value="appearance"
          className="min-w-0 [&_[data-slot=card]]:gap-3 [&_[data-slot=card]]:py-4
            lg:[@media(min-height:768px)]:[&_[data-slot=card]]:gap-4
            lg:[@media(min-height:900px)]:[&_[data-slot=card]]:py-6"
        >
          <Tabs defaultValue="layout" className="gap-3 lg:[@media(min-height:900px)]:gap-4">
            <TabsList aria-label="Ustawienia ekranu" className="h-auto max-w-full flex-wrap">
              <TabsTrigger value="layout">Układ i kolory</TabsTrigger>
              <TabsTrigger value="weather">Pogoda</TabsTrigger>
              <TabsTrigger value="countdown">Odliczanie</TabsTrigger>
              <TabsTrigger value="night">Tryb nocny</TabsTrigger>
            </TabsList>
            <TabsContent value="layout" className="min-w-0">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Tv className="size-5 text-brand" />
                    Układ ekranu i kolory
                  </CardTitle>
                </CardHeader>

                <CardContent className="grid grid-cols-1 items-start gap-4
                  lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                  <ScreenLayoutPreview
                    left={leftContentType}
                    center={centerContentType}
                    right={rightContentType}
                    colorTheme={colorTheme}
                    showNewsTicker={showNewsTicker}
                    luckyNumber={luckyNumber}
                  />

                  <div className="flex min-w-0 flex-col gap-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="flex flex-col gap-2">
                        <label htmlFor="select-left" className="text-sm font-medium">
                          Lewa
                        </label>
                        <Select value={leftContentType} onValueChange={setSelectedLeft} disabled={isMutating}>
                          <SelectTrigger id="select-left" className={layoutSelectClassName}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent position="popper">
                            <SelectGroup>
                              <SelectItem value="none">Wyłączona</SelectItem>
                              <SelectItem value="announcement">Ogłoszenia</SelectItem>
                              <SelectItem value="gallery">Galeria</SelectItem>
                              <SelectItem value="substitutions">Zastępstwa</SelectItem>
                              <SelectItem value="iframe">Strona internetowa</SelectItem>
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex flex-col gap-2">
                        <label htmlFor="select-center" className="text-sm font-medium">
                          Środek
                        </label>
                        <Select
                          value={centerContentType}
                          onValueChange={setSelectedCenter}
                          disabled={isMutating}
                        >
                          <SelectTrigger id="select-center" className={layoutSelectClassName}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent position="popper">
                            <SelectGroup>
                              <SelectItem value="none">Wyłączony</SelectItem>
                              <SelectItem value="presentation">Prezentacja PDF</SelectItem>
                              <SelectItem value="image">Obraz</SelectItem>
                              <SelectItem value="video">Film wideo</SelectItem>
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex flex-col gap-2">
                        <label htmlFor="select-right" className="text-sm font-medium">
                          Prawa
                        </label>
                        <Select
                          value={rightContentType}
                          onValueChange={setSelectedRight}
                          disabled={isMutating}
                        >
                          <SelectTrigger id="select-right" className={layoutSelectClassName}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent position="popper">
                            <SelectGroup>
                              <SelectItem value="none">Wyłączona</SelectItem>
                              <SelectItem value="announcement">Ogłoszenia</SelectItem>
                              <SelectItem value="gallery">Galeria</SelectItem>
                              <SelectItem value="substitutions">Zastępstwa</SelectItem>
                              <SelectItem value="iframe">Strona internetowa</SelectItem>
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="divide-y rounded-lg border bg-muted/30">
                      <div className="flex items-center justify-between gap-3 px-3 py-2">
                        <label htmlFor="layout-ticker" className="flex cursor-pointer items-center gap-2 text-sm">
                          <ScrollText className="size-4 shrink-0 text-brand" />
                          Pasek wiadomości
                        </label>
                        <Switch
                          id="layout-ticker"
                          checked={showNewsTicker}
                          onCheckedChange={setSelectedShowTicker}
                          disabled={isMutating}
                        />
                      </div>
                      <div className="flex items-center justify-between gap-3 px-3 py-2">
                        <label htmlFor="layout-bell" className="flex cursor-pointer items-center gap-2 text-sm">
                          <Bell className="size-4 shrink-0 text-brand" />
                          Odliczanie do dzwonka
                        </label>
                        <Switch
                          id="layout-bell"
                          checked={showBellCountdown}
                          onCheckedChange={setSelectedShowBellCountdown}
                          disabled={isMutating}
                        />
                      </div>
                    </div>

                    <div className="flex min-w-0 flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Palette className="size-4 text-brand" />
                          <h4 className="text-sm font-semibold">Kolor akcentu</h4>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          Aktywny:{' '}
                          <strong className="text-foreground">
                            {themeOptions.find((t) => t.id === colorTheme)?.name || colorTheme}
                          </strong>
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {themeOptions.map((theme) => {
                          const isSelected = colorTheme === theme.id
                          return (
                            <button
                              key={theme.id}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => setSelectedTheme(theme.id)}
                              disabled={isMutating}
                              className={`flex cursor-pointer items-center justify-center gap-1.5
                                rounded-lg border px-1.5 py-1.5 text-xs font-medium transition-colors ${
                                isSelected
                                  ? 'border-brand bg-brand-muted/50 text-foreground'
                                  : 'border-border hover:bg-muted/50 text-muted-foreground hover:text-foreground'
                              }`}
                            >
                              <span
                                className={`size-3 rounded-full shrink-0 border ${theme.bg} ${theme.border}`}
                              />
                              <span>{theme.name}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

            </TabsContent>
            <TabsContent value="weather" className="min-w-0">
              <Card>
                <CardHeader className="flex flex-row items-start justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <CardTitle className="text-base flex items-center gap-2">
                      <CloudSun className="size-5 text-brand" />
                      Pogoda na ekranie
                    </CardTitle>
                    <CardDescription>
                      Aktualna temperatura i stan pogody w dolnym pasku TV.
                    </CardDescription>
                  </div>
                  <Switch
                    checked={showWeather}
                    onCheckedChange={setSelectedShowWeather}
                    disabled={isMutating}
                    aria-label="Włącz lub wyłącz wyświetlanie pogody na pasku TV"
                  />
                </CardHeader>

                <CardContent className="flex flex-col gap-2">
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

                  <p className="text-xs text-muted-foreground">
                    Pogoda aktualizuje się automatycznie. W razie braku internetu kafelek pogody zostanie ukryty.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="countdown" className="min-w-0">
              <Card>
                <CardHeader className="flex flex-row items-start justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <CardTitle className="text-base flex items-center gap-2">
                      <CalendarClock className="size-5 text-brand" />
                      Odliczanie do wydarzenia
                    </CardTitle>
                    <CardDescription>
                      Odliczanie do ferii, wakacji lub egzaminów. Gdy jest wyłączone, na pasku TV
                      wyświetla się wiatr i wilgotność.
                    </CardDescription>
                  </div>
                  <Switch
                    checked={showCountdown}
                    onCheckedChange={setSelectedShowCountdown}
                    disabled={isMutating}
                    aria-label="Włącz lub wyłącz licznik odliczania na pasku TV"
                  />
                </CardHeader>

                <CardContent className="flex flex-col gap-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-medium">Nazwa wydarzenia</label>
                      <Input
                        value={countdownTitle}
                        onChange={(e) => setSelectedCountdownTitle(e.target.value)}
                        disabled={isMutating || !showCountdown}
                        placeholder="np. Do wakacji"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-medium">Data docelowa</label>
                      <Input
                        type="date"
                        value={countdownDate}
                        onChange={(e) => setSelectedCountdownDate(e.target.value)}
                        disabled={isMutating || !showCountdown}
                      />
                    </div>
                  </div>

                  <Separator />

                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex flex-col gap-0.5">
                        <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                          <Clock className="size-3.5 text-brand" />
                          Automatyczne ukrycie po wydarzeniu
                        </label>
                        <p className="text-xs text-muted-foreground">
                          Chowa licznik po upływie wybranej liczby dni od daty docelowej.
                        </p>
                      </div>
                      <Switch
                        size="sm"
                        checked={countdownAutoHide && showCountdown}
                        onCheckedChange={setSelectedCountdownAutoHide}
                        disabled={isMutating || !showCountdown}
                        aria-label="Automatycznie wyłącz licznik po upływie daty"
                      />
                    </div>

                    {countdownAutoHide && (
                      <div className="flex flex-wrap items-center gap-3 p-2.5 rounded-lg bg-muted/40 border">
                        <span className="text-xs text-muted-foreground">Wyłącz po:</span>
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
                      </div>
                    )}
                  </div>

                  <div className="p-3 rounded-lg bg-[#090b10] border border-zinc-800 flex items-center justify-between gap-2">
                    <span className="text-xs text-zinc-400">Podgląd na TV:</span>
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
            </TabsContent>
            <TabsContent value="night" className="min-w-0">
              <Card>
                <CardHeader className="flex flex-row items-start justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Moon className="size-5 text-brand" />
                      Tryb nocny (wygaszacz po lekcjach)
                    </CardTitle>
                    <CardDescription>
                      Poza godzinami pracy szkoły ekran TV przechodzi w ciemne tło z dyskretnym
                      zegarem — chroni matrycę i oszczędza prąd. Komunikat pilny zawsze ma
                      pierwszeństwo.
                    </CardDescription>
                  </div>
                  <Switch
                    checked={nightModeEnabled}
                    onCheckedChange={setSelectedNightModeEnabled}
                    disabled={isMutating}
                    aria-label="Włącz lub wyłącz tryb nocny po lekcjach"
                  />
                </CardHeader>

                <CardContent className="grid grid-cols-2 gap-2">
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <label htmlFor="schoolStartTime" className="text-xs font-medium">
                      Ekran aktywny od
                    </label>
                    <Input
                      id="schoolStartTime"
                      type="time"
                      value={schoolStartTime}
                      onChange={(e) => setSelectedSchoolStartTime(e.target.value)}
                      disabled={isMutating || !nightModeEnabled}
                    />
                  </div>

                  <div className="flex min-w-0 flex-col gap-1.5">
                    <label htmlFor="schoolEndTime" className="text-xs font-medium">
                      Wygaszenie o
                    </label>
                    <Input
                      id="schoolEndTime"
                      type="time"
                      value={schoolEndTime}
                      onChange={(e) => setSelectedSchoolEndTime(e.target.value)}
                      disabled={isMutating || !nightModeEnabled}
                    />
                  </div>

                  <div className="col-span-2 flex items-center justify-between gap-3 rounded-lg border bg-muted/30 px-3.5 py-2">
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold">Wygaszacz w weekendy</span>
                      <span className="text-xs text-muted-foreground">
                        Sobota i niedziela przez cały dzień.
                      </span>
                    </div>
                    <Switch
                      size="sm"
                      checked={nightModeWeekends}
                      onCheckedChange={setSelectedNightModeWeekends}
                      disabled={isMutating || !nightModeEnabled}
                      aria-label="Włącz wygaszacz w weekendy"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </TabsContent>
      </Tabs>

      {hasChanges && (
        <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-background/95 backdrop-blur-sm px-4 py-3 shadow-lg">
          <div className="flex items-center gap-2.5 text-sm">
            <Badge variant="outline">Niezapisane zmiany</Badge>
            <span className="text-muted-foreground hidden sm:inline">
              Zapisz, aby zaktualizować wszystkie ekrany TV.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={resetChanges}
              disabled={isMutating}
              className="cursor-pointer"
            >
              <RotateCcw data-icon="inline-start" />
              Odrzuć
            </Button>
            <Button
              size="sm"
              onClick={handleSubmit}
              disabled={isMutating}
              className="cursor-pointer"
            >
              {isMutating ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <Save data-icon="inline-start" />
              )}
              {isMutating ? 'Zapisywanie...' : 'Zapisz konfigurację'}
            </Button>
          </div>
        </div>
      )}

      <SubstitutionCreateSheet
        open={subCreateOpen}
        setOpen={setSubCreateOpen}
        mutate={mutateStats}
      />
      <AnnouncementCreateSheet
        open={annCreateOpen}
        setOpen={setAnnCreateOpen}
        mutate={mutateStats}
      />
    </main>
  )
}
