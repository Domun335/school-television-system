'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { Plus, UploadCloud, Clock } from 'lucide-react'

import SubstitutionCreateSheet from '@/components/crud/SubstitutionCreateSheet'
import SubstitutionCsvImportDialog from '@/components/admin/SubstitutionCsvImportDialog'
import LessonScheduleDialog from '@/components/admin/LessonScheduleDialog'
import { GenericDataTable } from '@/components/admin/GenericDataTable'
import { fetcher } from '@/lib/helpers'
import { columns } from './columns'

export default function AdminSubstitutions() {
  const { data: substitution, error, isLoading, mutate } = useSWR('/api/substitution', fetcher)
  const [createOpen, setCreateOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [scheduleOpen, setScheduleOpen] = useState(false)

  if (isLoading) return <Spinner className="m-auto size-16" />
  if (error) return <h1 className="text-4xl m-auto">Błąd serwera (500)</h1>

  return (
    <>
      <main className="w-full space-y-6 pb-12">
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b">
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold tracking-tight">Zarządzaj zastępstwami</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Dodawaj, edytuj lub masowo importuj zastępstwa. Godziny lekcji są synchronizowane z rozkładem dzwonków.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              variant="outline"
              onClick={() => setScheduleOpen(true)}
              className="gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Clock className="size-4 text-brand shrink-0" />
              Godziny lekcji
            </Button>

            <Button
              variant="outline"
              onClick={() => setImportOpen(true)}
              className="gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <UploadCloud className="size-4 text-brand shrink-0" />
              Importuj CSV
            </Button>

            <Button
              onClick={() => setCreateOpen(true)}
              className="gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="size-4 shrink-0" />
              Dodaj Zastępstwo
            </Button>
          </div>
        </header>

        <GenericDataTable
          data={substitution}
          columns={columns(mutate)}
          searchPlaceholder="Filtruj zastępstwa (klasa, nauczyciel, sala)..."
          emptyMessage="Brak dodanych zastępstw."
        />
      </main>

      <SubstitutionCreateSheet open={createOpen} setOpen={setCreateOpen} mutate={mutate} />
      <SubstitutionCsvImportDialog open={importOpen} setOpen={setImportOpen} mutate={mutate} />
      <LessonScheduleDialog open={scheduleOpen} setOpen={setScheduleOpen} />
    </>
  )
}
