'use client'

import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'

import SubstitutionCreateSheet from '@/components/crud/SubstitutionCreateSheet'
import { GenericDataTable } from '@/components/admin/GenericDataTable'
import { fetcher } from '@/lib/helpers'
import { columns } from './columns'
import { useState } from 'react'
import useSWR from 'swr'

export default function AdminSubstitutions() {
  const { data: substitution, error, isLoading, mutate } = useSWR('/api/substitution', fetcher)
  const [open, setOpen] = useState(false)

  if (isLoading) return <Spinner className="m-auto size-16" />
  if (error) return <h1 className="text-4xl m-auto">Error 500</h1>

  return (
    <>
      <main className="container mx-auto px-4 max-w-7xl">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl my-6 font-bold">Zarządzaj zastępstwami</h1>

          <Button variant="outline" onClick={() => setOpen(true)} className="cursor-pointer">
            Dodaj Zastępstwo
          </Button>
        </header>
        <GenericDataTable
          data={substitution}
          columns={columns(mutate)}
          searchPlaceholder="Filtruj zastępstwa (klasa, nauczyciel, sala)..."
          emptyMessage="Brak dodanych zastępstw."
        />
      </main>

      <SubstitutionCreateSheet open={open} setOpen={setOpen} mutate={mutate} />
    </>
  )
}
