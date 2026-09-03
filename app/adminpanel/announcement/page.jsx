'use client'

import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'

import AnnouncementCreateSheet from '@/components/crud/AnnouncementCreateSheet'
import { GenericDataTable } from '@/components/admin/GenericDataTable'
import { fetcher } from '@/lib/helpers'
import { columns } from './columns'
import { useState } from 'react'
import useSWR from 'swr'

export default function AdminAnnouncement() {
  const { data: announcement, error, isLoading, mutate } = useSWR('/api/announcement', fetcher)
  const [open, setOpen] = useState(false)

  if (isLoading) return <Spinner className="m-auto size-16" />
  if (error) return <h1 className="text-4xl m-auto">Error 500</h1>

  return (
    <>
      <main className="container mx-auto px-4 max-w-6xl">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl my-6 font-bold">Zarządzaj ogłoszeniami</h1>

          <Button variant="outline" onClick={() => setOpen(true)} className="cursor-pointer">
            Dodaj ogłoszenie
          </Button>
        </header>
        <GenericDataTable
          data={announcement}
          columns={columns(mutate)}
          searchPlaceholder="Filtruj ogłoszenia..."
          emptyMessage="Brak dodanych ogłoszeń."
        />
      </main>

      <AnnouncementCreateSheet open={open} setOpen={setOpen} mutate={mutate} />
    </>
  )
}
