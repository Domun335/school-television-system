'use client'

import { History, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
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
import AnnouncementCreateSheet from '@/components/crud/AnnouncementCreateSheet'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import AdminErrorState from '@/components/admin/AdminErrorState'
import { GenericDataTable } from '@/components/admin/GenericDataTable'
import { fetcher } from '@/lib/helpers'
import { columns } from './columns'
import { useState } from 'react'
import useSWR from 'swr'

export default function AdminAnnouncement() {
  const { data: announcement, error, isLoading, mutate } = useSWR('/api/announcement', fetcher)
  const [open, setOpen] = useState(false)
  const [confirmExpiredOpen, setConfirmExpiredOpen] = useState(false)
  const [isDeletingExpired, setIsDeletingExpired] = useState(false)

  if (error) {
    return (
      <AdminErrorState
        title="Nie udało się załadować ogłoszeń"
        onRetry={() => mutate()}
      />
    )
  }

  const list = Array.isArray(announcement) ? announcement : []
  const expiredCount = list.filter((item) => item.isExpired).length

  const handleDeleteExpired = async () => {
    setIsDeletingExpired(true)
    try {
      const res = await fetch('/api/announcement?scope=expired', { method: 'DELETE' })
      const resData = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast.error(resData?.message || 'Nie udało się usunąć wygasłych ogłoszeń')
        return
      }
      toast.success(resData?.message || 'Usunięto wygasłe ogłoszenia')
      setConfirmExpiredOpen(false)
      await mutate()
    } catch {
      toast.error('Błąd połączenia z serwerem')
    } finally {
      setIsDeletingExpired(false)
    }
  }

  return (
    <>
      <main className="w-full flex flex-col gap-6 pb-12">
        <AdminPageHeader
          title="Ogłoszenia"
          description="Dodawaj ogłoszenia na ekrany TV z opcjonalnym kodem QR i datą wygaśnięcia."
          actions={
            <>
              {expiredCount > 0 && (
                <Button
                  variant="outline"
                  onClick={() => setConfirmExpiredOpen(true)}
                  className="cursor-pointer"
                >
                  <History data-icon="inline-start" />
                  Usuń wygasłe ({expiredCount})
                </Button>
              )}

              <Button onClick={() => setOpen(true)} className="cursor-pointer">
                <Plus data-icon="inline-start" />
                Dodaj ogłoszenie
              </Button>
            </>
          }
        />

        <GenericDataTable
          data={list}
          isLoading={isLoading}
          columns={columns(mutate)}
          searchPlaceholder="Filtruj ogłoszenia..."
          emptyMessage="Brak dodanych ogłoszeń."
        />
      </main>

      <AnnouncementCreateSheet open={open} setOpen={setOpen} mutate={mutate} />

      <AlertDialog
        open={confirmExpiredOpen}
        onOpenChange={(isOpen) => !isOpen && !isDeletingExpired && setConfirmExpiredOpen(false)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Usunąć wygasłe ogłoszenia?</AlertDialogTitle>
            <AlertDialogDescription>
              Zostaną trwale usunięte wszystkie ogłoszenia po dacie wygaśnięcia ({expiredCount}).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeletingExpired}>Anuluj</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault()
                handleDeleteExpired()
              }}
              disabled={isDeletingExpired}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 cursor-pointer"
            >
              {isDeletingExpired && <Spinner data-icon="inline-start" />}
              {isDeletingExpired ? 'Usuwanie...' : 'Potwierdź usunięcie'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
