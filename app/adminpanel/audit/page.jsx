'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { fetcher } from '@/lib/helpers'
import { GenericDataTable } from '@/components/admin/GenericDataTable'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import AdminErrorState from '@/components/admin/AdminErrorState'
import { columns } from './columns'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RefreshCw, Search, Filter } from 'lucide-react'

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

  if (error) {
    return (
      <AdminErrorState
        title="Brak dostępu lub błąd ładowania dziennika"
        description="Tylko administratorzy mogą przeglądać dziennik zdarzeń."
        onRetry={() => mutate()}
      />
    )
  }

  return (
    <main className="w-full flex flex-col gap-6 pb-12">
      <AdminPageHeader
        title="Dziennik aktywności"
        description="Historia operacji, modyfikacji treści i logowań (ostatnie 30 dni)."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => mutate()}
            disabled={isValidating}
            className="cursor-pointer"
          >
            <RefreshCw
              data-icon="inline-start"
              className={isValidating ? 'animate-spin' : undefined}
            />
            Odśwież
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl border bg-card">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
            <Filter className="size-3.5 text-brand" /> Rodzaj akcji
          </label>
          <Select value={actionFilter} onValueChange={setActionFilter}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Wszystkie akcje" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">Wszystkie akcje</SelectItem>
                <SelectItem value="CREATE">Utworzenie</SelectItem>
                <SelectItem value="UPDATE">Edycja</SelectItem>
                <SelectItem value="DELETE">Usunięcie</SelectItem>
                <SelectItem value="LOGIN">Logowanie</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
            <Filter className="size-3.5 text-brand" /> Zasób
          </label>
          <Select value={resourceFilter} onValueChange={setResourceFilter}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Wszystkie zasoby" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">Wszystkie zasoby</SelectItem>
                <SelectItem value="Announcement">Ogłoszenia</SelectItem>
                <SelectItem value="Substitution">Zastępstwa</SelectItem>
                <SelectItem value="Display">Układ TV</SelectItem>
                <SelectItem value="User">Użytkownicy</SelectItem>
                <SelectItem value="Gallery">Galeria</SelectItem>
                <SelectItem value="Iframe">Osadzona strona</SelectItem>
                <SelectItem value="CenterContent">Treść centralna</SelectItem>
                <SelectItem value="Auth">Logowanie</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
            <Search className="size-3.5 text-brand" /> Szukaj w zdarzeniach
          </label>
          <Input
            placeholder="Szukaj po opisie lub użytkowniku..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <GenericDataTable
        data={logs}
        isLoading={isLoading}
        columns={columns}
        searchPlaceholder="Filtruj widoczne wiersze..."
        emptyMessage="Brak zdarzeń spełniających wybrane kryteria."
      />
    </main>
  )
}
