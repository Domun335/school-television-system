'use client'

import { ArrowUpDown } from 'lucide-react'

import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'

import Actions from '@/app/adminpanel/announcement/actions'

export const columns = (mutate) => [
  {
    accessorKey: 'id',
    header: 'ID',
    cell: ({ row }) => <span className="font-medium">{row.getValue('id')}</span>,
  },
  {
    accessorKey: 'title',
    header: 'Tytuł',
    cell: ({ row }) => (
      <span className="font-medium max-w-[220px] block break-words whitespace-normal">
        {row.getValue('title')}
      </span>
    ),
  },
  {
    accessorKey: 'content',
    header: 'Treść',
    cell: ({ row }) => (
      <ScrollArea className="w-48 h-20 p-2 rounded-md border">
        <p className="wrap-break-word whitespace-pre-wrap">{row.getValue('content')}</p>
      </ScrollArea>
    ),
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Data utworzenia
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
  },
  {
    accessorKey: 'Akcje',
    id: 'actions',
    cell: ({ row }) => <Actions data={row.original} mutate={mutate} />,
  },
]
