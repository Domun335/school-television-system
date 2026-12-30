'use client'

import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import GalleryCreateSheet from '@/components/crud/GalleryCreateSheet'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import AdminErrorState from '@/components/admin/AdminErrorState'
import { GenericDataTable } from '@/components/admin/GenericDataTable'
import { fetcher } from '@/lib/helpers'
import { columns } from './columns'
import { useState } from 'react'
import useSWR from 'swr'

export default function AdminGallery() {
  const { data: gallery, error, isLoading, mutate } = useSWR('/api/gallery', fetcher)
  const [open, setOpen] = useState(false)

  if (error) {
    return (
      <AdminErrorState
        title="Nie udało się załadować galerii"
        onRetry={() => mutate()}
      />
    )
  }

  return (
    <>
      <main className="w-full flex flex-col gap-6 pb-12">
        <AdminPageHeader
          title="Galeria zdjęć"
          description="Zdjęcia wyświetlane w bocznej kolumnie na ekranach telewizorów."
          actions={
            <Button onClick={() => setOpen(true)} className="cursor-pointer">
              <Plus data-icon="inline-start" />
              Dodaj zdjęcie
            </Button>
          }
        />

        <GenericDataTable
          data={gallery || []}
          isLoading={isLoading}
          columns={columns(mutate)}
          searchPlaceholder="Filtruj zdjęcia..."
          emptyMessage="Brak dodanych zdjęć w galerii."
        />
      </main>

      <GalleryCreateSheet open={open} setOpen={setOpen} mutate={mutate} />
    </>
  )
}
