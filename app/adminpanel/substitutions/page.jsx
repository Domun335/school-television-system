'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { toast } from 'sonner'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Plus, UploadCloud, Clock, Trash2, History } from 'lucide-react'

import SubstitutionCreateSheet from '@/components/crud/SubstitutionCreateSheet'
import SubstitutionCsvImportDialog from '@/components/admin/SubstitutionCsvImportDialog'
import LessonScheduleDialog from '@/components/admin/LessonScheduleDialog'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import AdminErrorState from '@/components/admin/AdminErrorState'
import { GenericDataTable } from '@/components/admin/GenericDataTable'
import { fetcher } from '@/lib/helpers'
import { columns } from './columns'

export default function AdminSubstitutions() {
  const { data: substitution, error, isLoading, mutate } = useSWR('/api/substitution', fetcher)
  const [createOpen, setCreateOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [bulkScope, setBulkScope] = useState(null)
  const [isDeletingBulk, setIsDeletingBulk] = useState(false)

  if (error) {
    return (
      <AdminErrorState
        title="Nie udało się załadować zastępstw"
        onRetry={() => mutate()}
      />
    )
  }

  const list = Array.isArray(substitution) ? substitution : []
  const pastCount = list.filter((item) => item.isPast).length

  const handleBulkDelete = async () => {
    if (!bulkScope) return
    setIsDeletingBulk(true)
    try {
      const res = await fetch(`/api/substitution?scope=${bulkScope}`, { method: 'DELETE' })
      const resData = await res.json()
      if (!res.ok) {
        toast.error(resData?.message || 'Nie udało się usunąć zastępstw')
        return
      }
      toast.success(resData?.message || 'Usunięto zastępstwa')
      setBulkScope(null)
      await mutate()
    } catch {
      toast.error('Błąd połączenia z serwerem')
    } finally {
      setIsDeletingBulk(false)
    }
  }

  return (
    <>
      <main className="w-full flex flex-col gap-6 pb-12">
        <AdminPageHeader
          title="Zastępstwa"
          description="Dodawaj zastępstwa na dzisiaj lub kolejne dni. Archiwalne wpisy automatycznie znikają z ekranów TV."
          actions={
            <>
              {pastCount > 0 && (
                <Button
                  variant="outline"
                  onClick={() => setBulkScope('past')}
                  className="cursor-pointer"
                >
                  <History data-icon="inline-start" />
                  Usuń przeszłe ({pastCount})
                </Button>
              )}

              {list.length > 0 && (
                <Button
                  variant="outline"
                  onClick={() => setBulkScope('all')}
                  className="cursor-pointer text-destructive hover:text-destructive"
                >
                  <Trash2 data-icon="inline-start" />
                  Wyczyść wszystkie
                </Button>
              )}

              <Button
                variant="outline"
                onClick={() => setScheduleOpen(true)}
                className="cursor-pointer"
              >
                <Clock data-icon="inline-start" />
                Godziny lekcji
              </Button>

              <Button
                variant="outline"
                onClick={() => setImportOpen(true)}
                className="cursor-pointer"
              >
                <UploadCloud data-icon="inline-start" />
                Importuj CSV
              </Button>

              <Button onClick={() => setCreateOpen(true)} className="cursor-pointer">
                <Plus data-icon="inline-start" />
                Dodaj zastępstwo
              </Button>
            </>
          }
        />

        <GenericDataTable
          data={list}
          isLoading={isLoading}
          columns={columns(mutate)}
          searchPlaceholder="Filtruj zastępstwa (klasa, nauczyciel, sala, data)..."
          emptyMessage="Brak dodanych zastępstw."
        />
      </main>

      <SubstitutionCreateSheet open={createOpen} setOpen={setCreateOpen} mutate={mutate} />
      <SubstitutionCsvImportDialog open={importOpen} setOpen={setImportOpen} mutate={mutate} />
      <LessonScheduleDialog open={scheduleOpen} setOpen={setScheduleOpen} />

      <AlertDialog
        open={Boolean(bulkScope)}
        onOpenChange={(isOpen) => !isOpen && !isDeletingBulk && setBulkScope(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {bulkScope === 'past'
                ? 'Usunąć archiwalne zastępstwa?'
                : 'Wyczyścić wszystkie zastępstwa?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {bulkScope === 'past'
                ? `Zostaną trwale usunięte wszystkie zastępstwa z dni wcześniejszych niż dzisiaj (${pastCount}).`
                : `Zostaną trwale usunięte wszystkie zastępstwa z bazy (${list.length}). Tej operacji nie można cofnąć.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeletingBulk}>Anuluj</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault()
                handleBulkDelete()
              }}
              disabled={isDeletingBulk}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 cursor-pointer"
            >
              {isDeletingBulk && <Spinner data-icon="inline-start" />}
              {isDeletingBulk ? 'Usuwanie...' : 'Potwierdź usunięcie'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
