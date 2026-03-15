'use client'

import { ArrowUpDown } from 'lucide-react'

import { Button } from '@/components/ui/button'

import Actions from '@/app/adminpanel/gallery/actions'
import Image from 'next/image'

export const columns = (mutate) => [
  {
    accessorKey: 'id',
    header: 'ID',
    cell: ({ row }) => <span className="font-medium">{row.getValue('id')}</span>,
  },
  {
    accessorKey: 'title',
    header: 'Tytuł',
  },
  {
    accessorKey: 'path',
    header: 'Ścieżka',
  },
  {
    id: 'preview',
    header: 'Podgląd',
    cell: ({ row }) => (
      <Image
        src={row.original.path}
        alt={row.original.title}
        width={50}
        height={50}
        className="rounded-md object-cover"
      />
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
