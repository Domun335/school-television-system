'use client'

import { ArrowUpDown, PlusCircle, RefreshCw, Trash2, LogIn } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

const getActionBadge = (action) => {
  switch (action) {
    case 'CREATE':
      return (
        <Badge variant="default">
          <PlusCircle />
          Utworzenie
        </Badge>
      )
    case 'UPDATE':
      return (
        <Badge variant="secondary">
          <RefreshCw />
          Edycja
        </Badge>
      )
    case 'DELETE':
      return (
        <Badge variant="destructive">
          <Trash2 />
          Usunięcie
        </Badge>
      )
    case 'LOGIN':
      return (
        <Badge variant="outline">
          <LogIn />
          Logowanie
        </Badge>
      )
    default:
      return <Badge variant="secondary">{action}</Badge>
  }
}

export const columns = [
  {
    accessorKey: 'action',
    header: 'Akcja',
    cell: ({ row }) => getActionBadge(row.getValue('action')),
  },
  {
    accessorKey: 'resource',
    header: 'Zasób',
    cell: ({ row }) => (
      <Badge variant="outline" className="font-mono">
        {row.getValue('resource')}
      </Badge>
    ),
  },
  {
    accessorKey: 'details',
    header: 'Szczegóły zdarzenia',
    cell: ({ row }) => (
      <span className="text-sm text-foreground block max-w-md break-words">
        {row.getValue('details')}
      </span>
    ),
  },
  {
    accessorKey: 'userName',
    header: 'Użytkownik',
    cell: ({ row }) => (
      <span className="text-xs font-semibold text-muted-foreground">
        {row.getValue('userName')}
      </span>
    ),
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Czas zdarzenia
        <ArrowUpDown data-icon="inline-end" />
      </Button>
    ),
    cell: ({ row }) => (
      <span className="text-xs text-muted-foreground whitespace-nowrap tabular-nums">
        {row.getValue('createdAt')}
      </span>
    ),
  },
]
