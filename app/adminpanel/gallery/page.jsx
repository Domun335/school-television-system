'use client'

import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'

import GalleryCreateSheet from '@/components/crud/GalleryCreateSheet'
import { GenericDataTable } from '@/components/admin/GenericDataTable'
import { fetcher } from '@/lib/helpers'
import { columns } from './columns'
import { useState } from 'react'
import useSWR from 'swr'

export default function AdminGallery() {
  const { data: gallery, error, isLoading, mutate } = useSWR('/api/gallery', fetcher)
  const [open, setOpen] = useState(false)

  if (isLoading) return <Spinner className="m-auto size-16" />
  if (error) return <h1 className="text-4xl m-auto">Error 500</h1>

  return (
    <>
      <main className="container mx-auto px-4 max-w-6xl">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl my-6 font-bold">Zarządzaj treścią galerii</h1>

          <Button variant="outline" onClick={() => setOpen(true)} className="cursor-pointer">
            Dodaj obraz
          </Button>
        </header>
        <GenericDataTable
          data={gallery}
          columns={columns(mutate)}
          searchPlaceholder="Filtruj galerię..."
          emptyMessage="Brak dodanych zdjęć w galerii."
        />
      </main>

      <GalleryCreateSheet open={open} setOpen={setOpen} mutate={mutate} />
    </>
  )
}
