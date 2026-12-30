'use client'

import { ArrowUpDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Actions from '@/app/adminpanel/gallery/actions'

export const columns = (mutate) => [
  {
    id: 'preview',
    header: 'Podgląd',
    cell: ({ row }) => (
      <img
        src={row.original.path}
        alt={row.original.title || 'Zdjęcie z galerii'}
        className="h-12 w-16 rounded-md object-cover border bg-muted shrink-0"
      />
    ),
  },
  {
    accessorKey: 'title',
    header: 'Tytuł',
    cell: ({ row }) => {
      const title = row.getValue('title')
      return title ? (
        <span className="font-medium break-words whitespace-normal">{title}</span>
      ) : (
        <span className="text-muted-foreground italic text-sm">Bez tytułu</span>
      )
    },
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Data dodania
        <ArrowUpDown data-icon="inline-end" />
      </Button>
    ),
    cell: ({ row }) => (
      <span className="text-xs text-muted-foreground whitespace-nowrap tabular-nums">
        {row.getValue('createdAt')}
      </span>
    ),
  },
  {
    accessorKey: 'Akcje',
    id: 'actions',
    cell: ({ row }) => <Actions data={row.original} mutate={mutate} />,
  },
]
