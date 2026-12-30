'use client'

import { ArrowUpDown } from 'lucide-react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import Actions from '@/app/adminpanel/newsticker/actions'

export const columns = (mutate) => [
  {
    accessorKey: 'title',
    header: 'Tytuł',
    cell: ({ row }) => (
      <span className="font-semibold max-w-[240px] block break-words whitespace-normal">
        {row.getValue('title')}
      </span>
    ),
  },
  {
    accessorKey: 'content',
    header: 'Treść',
    cell: ({ row }) => (
      <ScrollArea className="w-72 h-20 p-2 rounded-md border text-xs">
        <p className="wrap-break-word whitespace-pre-wrap">{row.getValue('content')}</p>
      </ScrollArea>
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
