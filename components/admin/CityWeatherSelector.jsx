'use client'

import { useState, useEffect, useRef, useTransition } from 'react'
import {
  Search,
  MapPin,
  Loader2,
  X,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Sun,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
  Wind,
  Droplets,
  Check,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

function WeatherIcon({ icon, className = 'size-5' }) {
  switch (icon) {
    case 'Sun':
      return <Sun className={className} />
    case 'CloudSun':
      return <CloudSun className={className} />
    case 'Cloud':
      return <Cloud className={className} />
    case 'CloudFog':
      return <CloudFog className={className} />
    case 'CloudDrizzle':
      return <CloudDrizzle className={className} />
    case 'CloudRain':
      return <CloudRain className={className} />
    case 'CloudSnow':
      return <CloudSnow className={className} />
    case 'CloudLightning':
      return <CloudLightning className={className} />
    default:
      return <CloudSun className={className} />
  }
}

export default function CityWeatherSelector({
  city = 'Warszawa',
  lat = 52.23,
  lon = 21.01,
  disabled = false,
  onSelectCity,
  onChangeCity,
  onChangeLat,
  onChangeLon,
}) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(false)

  const [preview, setPreview] = useState(null)
  const [previewUnavailable, setPreviewUnavailable] = useState(false)
  const [isLoadingPreview, setIsLoadingPreview] = useState(false)
  const [, startTransition] = useTransition()

  const dropdownRef = useRef(null)
  const inputRef = useRef(null)

  // Fetch live weather preview whenever lat/lon/city changes
  useEffect(() => {
    if (lat === undefined || lon === undefined) return
    const controller = new AbortController()

    const fetchPreview = async () => {
      setIsLoadingPreview(true)
      try {
        const res = await fetch(
          `/api/weather/preview?lat=${lat}&lon=${lon}&city=${encodeURIComponent(city || 'Warszawa')}`,
          { signal: controller.signal },
        )
        if (res.ok) {
          const data = await res.json()
          setPreview(data || null)
          setPreviewUnavailable(!data)
        } else {
          setPreview(null)
          setPreviewUnavailable(true)
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Błąd pobierania podglądu pogody:', err)
          setPreview(null)
          setPreviewUnavailable(true)
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingPreview(false)
        }
      }
    }

    fetchPreview()

    return () => {
      controller.abort()
    }
  }, [lat, lon, city])

  const handleQueryChange = (val) => {
    setQuery(val)
    if (val.trim().length >= 2) {
      setIsSearching(true)
    } else {
      setIsSearching(false)
      setResults([])
    }
    if (!isOpen) setIsOpen(true)
  }

  // Debounced search for cities with race-condition prevention
  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      return
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(async () => {
      try {
        const res = await fetch(`/api/weather/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        })
        if (res.ok) {
          const data = await res.json()
          startTransition(() => {
            setResults(Array.isArray(data) ? data : [])
            setIsOpen(true)
          })
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Błąd wyszukiwania miejscowości:', err)
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false)
        }
      }
    }, 280)

    return () => {
      clearTimeout(timeoutId)
      controller.abort()
    }
  }, [query])

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelect = (item) => {
    if (onSelectCity) {
      onSelectCity({
        city: item.name,
        lat: item.latitude,
        lon: item.longitude,
      })
    }
    setQuery('')
    setIsOpen(false)
  }

  const handleRefreshPreview = async () => {
    setIsLoadingPreview(true)
    try {
      const res = await fetch(
        `/api/weather/preview?lat=${lat}&lon=${lon}&city=${encodeURIComponent(city || 'Warszawa')}`,
      )
      if (res.ok) {
        const data = await res.json()
        setPreview(data || null)
        setPreviewUnavailable(!data)
      } else {
        setPreview(null)
        setPreviewUnavailable(true)
      }
    } catch (err) {
      console.error('Błąd odświeżania podglądu:', err)
      setPreview(null)
      setPreviewUnavailable(true)
    } finally {
      setIsLoadingPreview(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <Search className="size-3.5 text-brand" />
          <span>Wyszukaj miasto lub miejscowość</span>
        </label>

        <div className="relative" ref={dropdownRef}>
          <div className="relative flex items-center">
            <Search className="absolute left-3 size-4 text-muted-foreground pointer-events-none" />
            <Input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              onFocus={() => {
                if (results.length > 0) setIsOpen(true)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setIsOpen(false)
                }
              }}
              disabled={disabled}
              placeholder="Wpisz nazwę miejscowości (np. Gdynia, Zakopane, Kołobrzeg)..."
              className="pl-9 pr-9 h-10 text-sm bg-background/80 border-border/80 focus-visible:ring-brand focus-visible:border-brand"
            />
            <div className="absolute right-2.5 flex items-center gap-1">
              {isSearching && <Loader2 className="size-4 animate-spin text-brand" />}
              {!isSearching && query.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('')
                    setResults([])
                    setIsOpen(false)
                    inputRef.current?.focus()
                  }}
                  className="p-1 text-muted-foreground hover:text-foreground rounded-md hover:bg-muted/80 transition-colors"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Autocomplete Dropdown */}
          {isOpen && (
            <div className="absolute z-50 mt-1.5 w-full rounded-xl border border-border bg-popover/95 backdrop-blur-md shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
              {isSearching && results.length === 0 ? (
                <div className="flex items-center justify-center gap-2 py-6 text-xs text-muted-foreground">
                  <Loader2 className="size-4 animate-spin text-brand" />
                  <span>Wyszukiwanie w bazie Open-Meteo...</span>
                </div>
              ) : results.length === 0 ? (
                <div className="py-6 px-4 text-center text-xs text-muted-foreground">
                  {query.trim().length >= 2 ? (
                    <span>Nie znaleziono miejscowości dla zapytania &ldquo;{query}&rdquo;.</span>
                  ) : (
                    <span>Wpisz co najmniej 2 znaki, aby rozpocząć wyszukiwanie.</span>
                  )}
                </div>
              ) : (
                <div className="max-h-64 overflow-y-auto divide-y divide-border/40 p-1">
                  {results.map((item) => {
                    const isCurrent =
                      city.toLowerCase() === item.name.toLowerCase() &&
                      Math.abs(lat - item.latitude) < 0.05 &&
                      Math.abs(lon - item.longitude) < 0.05

                    return (
                      <button
                        key={`${item.id}-${item.latitude}-${item.longitude}`}
                        type="button"
                        onClick={() => handleSelect(item)}
                        className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between gap-3 transition-colors text-sm cursor-pointer ${
                          isCurrent
                            ? 'bg-brand-muted/60 text-brand font-medium'
                            : 'hover:bg-muted text-foreground'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <MapPin
                            className={`size-4 shrink-0 ${
                              isCurrent ? 'text-brand' : 'text-muted-foreground'
                            }`}
                          />
                          <div className="truncate">
                            <span className="font-semibold text-foreground">{item.name}</span>
                            {item.admin1 && (
                              <span className="text-xs text-muted-foreground ml-2">
                                {item.admin1}
                              </span>
                            )}
                            <span className="text-[11px] text-muted-foreground/70 ml-1.5">
                              ({item.country || item.countryCode})
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[11px] font-mono text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-md border border-border/40">
                            {item.latitude}°N, {item.longitude}°E
                          </span>
                          {isCurrent && <Check className="size-4 text-brand" />}
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Selected City & Live Weather Preview Card */}
      <div className="p-4 rounded-xl bg-muted/20 border border-border/80 space-y-3 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/60 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-brand/10 text-brand">
              <MapPin className="size-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-foreground">
                  {city || 'Nie wybrano miasta'}
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-muted text-muted-foreground border border-border/50">
                  {lat}°N, {lon}°E
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Współrzędne wykorzystywane do generowania prognozy pogody na ekranie TV.
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleRefreshPreview}
            disabled={disabled || isLoadingPreview}
            className="h-8 text-xs gap-1.5 self-start sm:self-auto cursor-pointer"
            title="Odśwież dane pogodowe"
          >
            <RefreshCw className={`size-3.5 ${isLoadingPreview ? 'animate-spin text-brand' : ''}`} />
            <span>Odśwież</span>
          </Button>
        </div>

        {/* Live Weather Box */}
        {preview ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="flex items-center gap-3 p-2.5 rounded-lg bg-background/60 border border-border/50 sm:col-span-1">
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500 border border-amber-500/20 shrink-0">
                <WeatherIcon icon={preview.icon} className="size-6" />
              </div>
              <div className="min-w-0">
                <div className="text-xl font-black text-foreground">
                  {preview.temperature > 0 ? `+${preview.temperature}` : preview.temperature}°C
                </div>
                <div className="text-xs text-muted-foreground truncate font-medium">
                  {preview.conditionLabel || 'Pogoda'}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-around sm:justify-start gap-4 p-2.5 rounded-lg bg-background/60 border border-border/50 sm:col-span-2 text-xs">
              <div className="flex items-center gap-2">
                <Droplets className="size-4 text-sky-400 shrink-0" />
                <div>
                  <span className="text-muted-foreground block text-[10px] uppercase font-semibold">
                    Wilgotność
                  </span>
                  <span className="font-semibold text-foreground">{preview.humidity}%</span>
                </div>
              </div>

              <div className="h-6 w-px bg-border/60" />

              <div className="flex items-center gap-2">
                <Wind className="size-4 text-emerald-400 shrink-0" />
                <div>
                  <span className="text-muted-foreground block text-[10px] uppercase font-semibold">
                    Wiatr
                  </span>
                  <span className="font-semibold text-foreground">{preview.windSpeed} km/h</span>
                </div>
              </div>

              <div className="h-6 w-px bg-border/60" />

              <div>
                <span className="text-muted-foreground block text-[10px] uppercase font-semibold">
                  Odczuwalna
                </span>
                <span className="font-semibold text-foreground">
                  {preview.apparentTemperature > 0
                    ? `+${preview.apparentTemperature}`
                    : preview.apparentTemperature}
                  °C
                </span>
              </div>
            </div>
          </div>
        ) : previewUnavailable ? (
          <p className="text-xs text-muted-foreground italic pt-1">
            Podgląd pogody jest chwilowo niedostępny (brak połączenia z internetem lub serwisem pogodowym).
          </p>
        ) : null}
      </div>

      {/* Collapsible Advanced Coordinates Manual Input */}
      <div className="border border-border/60 rounded-xl overflow-hidden bg-background/40">
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          disabled={disabled}
          className="w-full flex items-center justify-between p-3 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="size-3.5 text-brand" />
            <span>Zaawansowane: ręczna korekta współrzędnych GPS</span>
          </div>
          {showAdvanced ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
        </button>

        {showAdvanced && (
          <div className="p-3.5 pt-1 border-t border-border/50 space-y-3 bg-muted/10 animate-in fade-in duration-200">
            <p className="text-[11px] text-muted-foreground">
              Możesz ręcznie dostosować nazwę miejscowości wyświetlaną na tablicy lub precyzyjne
              współrzędne geograficzne.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1 sm:col-span-1">
                <label className="text-xs font-medium text-foreground">Nazwa na tablicy</label>
                <Input
                  value={city}
                  onChange={(e) => onChangeCity && onChangeCity(e.target.value)}
                  disabled={disabled}
                  placeholder="np. Warszawa"
                  className="h-8 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Szerokość (°N)</label>
                <Input
                  type="number"
                  step="0.01"
                  value={lat}
                  onChange={(e) => onChangeLat && onChangeLat(parseFloat(e.target.value) || 0)}
                  disabled={disabled}
                  placeholder="52.23"
                  className="h-8 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Długość (°E)</label>
                <Input
                  type="number"
                  step="0.01"
                  value={lon}
                  onChange={(e) => onChangeLon && onChangeLon(parseFloat(e.target.value) || 0)}
                  disabled={disabled}
                  placeholder="21.01"
                  className="h-8 text-xs"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
