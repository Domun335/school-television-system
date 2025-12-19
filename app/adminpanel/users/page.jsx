'use client'

import { Spinner } from '@/components/ui/spinner'

import { DataTable } from './data-table'
import { fetcher } from '@/lib/helpers'
import { columns } from './columns'
import useSWR from 'swr'

export default function Users() {
  const { data: users, error, isLoading, mutate } = useSWR('/api/users', fetcher)

  if (isLoading) return <Spinner className="m-auto size-16" />
  if (error) return <h1 className="text-4xl m-auto">Error 500</h1>

  return (
    <main className="container mx-auto px-4 max-w-4xl">
      <h1 className="text-2xl my-6 font-bold">Zarządzaj użytkownikami</h1>
      <DataTable data={users} columns={columns(mutate)} />
    </main>
  )
}
