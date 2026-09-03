'use client'

import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'

import NewsCreateSheet from '@/components/crud/NewsCreateSheet'
import { GenericDataTable } from '@/components/admin/GenericDataTable'
import { fetcher } from '@/lib/helpers'
import { columns } from './columns'
import { useState } from 'react'
import useSWR from 'swr'

export default function AdminNewsTicker() {
  const { data: news, error, isLoading, mutate } = useSWR('/api/news', fetcher)
  const [open, setOpen] = useState(false)

  if (isLoading) return <Spinner className="m-auto size-16" />
  if (error) return <h1 className="text-4xl m-auto">Error 500</h1>

  return (
    <>
      <main className="container mx-auto px-4 max-w-6xl">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl my-6 font-bold">Zarządzaj paskiem wiadomości</h1>

          <Button variant="outline" onClick={() => setOpen(true)} className="cursor-pointer">
            Dodaj wiadomość
          </Button>
        </header>
        <GenericDataTable
          data={news}
          columns={columns(mutate)}
          searchPlaceholder="Filtruj pasek wiadomości..."
          emptyMessage="Brak wiadomości w pasku."
        />
      </main>

      <NewsCreateSheet open={open} setOpen={setOpen} mutate={mutate} />
    </>
  )
}
