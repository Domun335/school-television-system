'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { fetcher } from '@/lib/helpers'
import { GenericDataTable } from '@/components/admin/GenericDataTable'
import { columns } from './columns'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ShieldAlert, RefreshCw, Search, Filter } from 'lucide-react'

export default function AuditLogPage() {
  const [actionFilter, setActionFilter] = useState('all')
  const [resourceFilter, setResourceFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  const queryParams = new URLSearchParams()
  if (actionFilter !== 'all') queryParams.set('action', actionFilter)
  if (resourceFilter !== 'all') queryParams.set('resource', resourceFilter)
  if (searchQuery.trim()) queryParams.set('search', searchQuery.trim())
  queryParams.set('limit', '200')

  const url = `/api/audit?${queryParams.toString()}`
  const { data, error, isLoading, mutate, isValidating } = useSWR(url, fetcher, {
    revalidateOnFocus: false,
  })

  const logs = data?.logs || []

  return (
    <main className="container mx-auto px-4 max-w-7xl pb-12">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 my-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <ShieldAlert className="size-6 text-brand" />
            Dziennik Zdarzeń (Audit Log)
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Historia operacji administracyjnych, modyfikacji danych i bezpieczeństwa systemu.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => mutate()}
          disabled={isValidating}
          className="gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`size-3.5 ${isValidating ? 'animate-spin text-brand' : ''}`} />
          Odśwież
        </Button>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6 p-4 rounded-xl border bg-card/60 backdrop-blur-xs">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
            <Filter className="size-3.5 text-brand" /> Rodzaj akcji
          </label>
          <Select value={actionFilter} onValueChange={setActionFilter}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Wszystkie akcje" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Wszystkie akcje</SelectItem>
              <SelectItem value="CREATE">Utworzenie (CREATE)</SelectItem>
              <SelectItem value="UPDATE">Edycja (UPDATE)</SelectItem>
              <SelectItem value="DELETE">Usunięcie (DELETE)</SelectItem>
              <SelectItem value="LOGIN">Logowanie (LOGIN)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
            <Filter className="size-3.5 text-brand" /> Zasób
          </label>
          <Select value={resourceFilter} onValueChange={setResourceFilter}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Wszystkie zasoby" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Wszystkie zasoby</SelectItem>
              <SelectItem value="Announcement">Ogłoszenia (Announcement)</SelectItem>
              <SelectItem value="Substitution">Zastępstwa (Substitution)</SelectItem>
              <SelectItem value="Display">Układ TV (Display)</SelectItem>
              <SelectItem value="User">Użytkownicy (User)</SelectItem>
              <SelectItem value="Gallery">Galeria (Gallery)</SelectItem>
              <SelectItem value="Iframe">Iframe</SelectItem>
              <SelectItem value="CenterContent">Środkowy moduł</SelectItem>
              <SelectItem value="Auth">Autoryzacja (Auth)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
            <Search className="size-3.5 text-brand" /> Szukaj w zdarzeniach
          </label>
          <Input
            placeholder="Szukaj po opisie lub użytkowniku..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center">
          <Spinner className="size-10 text-brand" />
          <p className="text-sm text-muted-foreground mt-3">Wczytywanie dziennika zdarzeń...</p>
        </div>
      ) : error ? (
        <div className="p-8 text-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-700 dark:text-red-400">
          <p className="font-semibold">Brak dostępu lub błąd serwera</p>
          <p className="text-xs mt-1">
            Tylko administratorzy mają uprawnienia do przeglądania dziennika audytu.
          </p>
        </div>
      ) : (
        <GenericDataTable
          data={logs}
          columns={columns}
          searchPlaceholder="Filtruj widoczne wiersze..."
          emptyMessage="Brak zdarzeń spełniających wybrane kryteria."
        />
      )}
    </main>
  )
}
