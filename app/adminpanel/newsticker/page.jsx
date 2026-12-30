'use client'

import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import NewsCreateSheet from '@/components/crud/NewsCreateSheet'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import AdminErrorState from '@/components/admin/AdminErrorState'
import { GenericDataTable } from '@/components/admin/GenericDataTable'
import { fetcher } from '@/lib/helpers'
import { columns } from './columns'
import { useState } from 'react'
import useSWR from 'swr'

export default function AdminNewsTicker() {
  const { data: news, error, isLoading, mutate } = useSWR('/api/news', fetcher)
  const [open, setOpen] = useState(false)

  if (error) {
    return (
      <AdminErrorState
        title="Nie udało się załadować paska wiadomości"
        onRetry={() => mutate()}
      />
    )
  }

  return (
    <>
      <main className="w-full flex flex-col gap-6 pb-12">
        <AdminPageHeader
          title="Pasek wiadomości"
          description="Krótkie komunikaty przewijające się u dołu ekranu telewizora."
          actions={
            <Button onClick={() => setOpen(true)} className="cursor-pointer">
              <Plus data-icon="inline-start" />
              Dodaj wiadomość
            </Button>
          }
        />

        <GenericDataTable
          data={news || []}
          isLoading={isLoading}
          columns={columns(mutate)}
          searchPlaceholder="Filtruj wiadomości..."
          emptyMessage="Brak wiadomości na pasku."
        />
      </main>

      <NewsCreateSheet open={open} setOpen={setOpen} mutate={mutate} />
    </>
  )
}
