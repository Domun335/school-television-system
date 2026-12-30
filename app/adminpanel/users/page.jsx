'use client'

import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import UserCreateSheet from '@/components/crud/UserCreateSheet'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import AdminErrorState from '@/components/admin/AdminErrorState'
import { GenericDataTable } from '@/components/admin/GenericDataTable'
import { fetcher } from '@/lib/helpers'
import { columns } from './columns'
import { useState } from 'react'
import useSWR from 'swr'

export default function Users() {
  const { data: users, error, isLoading, mutate } = useSWR('/api/users', fetcher)
  const [open, setOpen] = useState(false)

  if (error) {
    return (
      <AdminErrorState
        title="Nie udało się załadować listy użytkowników"
        onRetry={() => mutate()}
      />
    )
  }

  return (
    <>
      <main className="w-full flex flex-col gap-6 pb-12">
        <AdminPageHeader
          title="Użytkownicy"
          description="Zarządzaj kontami administratorów oraz edytorów (np. sekretariatu)."
          actions={
            <Button onClick={() => setOpen(true)} className="cursor-pointer">
              <Plus data-icon="inline-start" />
              Dodaj użytkownika
            </Button>
          }
        />

        <GenericDataTable
          data={users || []}
          isLoading={isLoading}
          columns={columns(mutate)}
          searchPlaceholder="Filtruj użytkowników..."
          emptyMessage="Brak użytkowników w systemie."
        />
      </main>

      <UserCreateSheet open={open} setOpen={setOpen} mutate={mutate} />
    </>
  )
}
