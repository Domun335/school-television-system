'use client'

import { ArrowUpDown, ShieldAlert, PlusCircle, RefreshCw, Trash2, LogIn } from 'lucide-react'
import { Button } from '@/components/ui/button'

const getActionBadge = (action) => {
  switch (action) {
    case 'CREATE':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
          <PlusCircle className="size-3" />
          UTWORZENIE
        </span>
      )
    case 'UPDATE':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/25">
          <RefreshCw className="size-3" />
          EDYCJA
        </span>
      )
    case 'DELETE':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-red-500/15 text-red-700 dark:text-red-400 border border-red-500/25">
          <Trash2 className="size-3" />
          USUNIĘCIE
        </span>
      )
    case 'LOGIN':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-sky-500/15 text-sky-700 dark:text-sky-400 border border-sky-500/25">
          <LogIn className="size-3" />
          LOGOWANIE
        </span>
      )
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-muted text-muted-foreground">
          {action}
        </span>
      )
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
      <span className="font-mono text-xs bg-muted/60 px-1.5 py-0.5 rounded font-medium">
        {row.getValue('resource')}
      </span>
    ),
  },
  {
    accessorKey: 'details',
    header: 'Szczegóły zdarzenia',
    cell: ({ row }) => (
      <span className="text-sm font-medium text-foreground block max-w-md break-words">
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
        <ArrowUpDown className="ml-2 h-3.5 w-3.5" />
      </Button>
    ),
    cell: ({ row }) => (
      <span className="text-xs text-muted-foreground whitespace-nowrap">
        {row.getValue('createdAt')}
      </span>
    ),
  },
]
