'use client'

import { ArrowUpDown } from 'lucide-react'

import { Button } from '@/components/ui/button'

import Actions from '@/app/adminpanel/users/actions'

export const columns = (mutate) => [
  {
    accessorKey: 'id',
    header: 'ID',
    cell: ({ row }) => <span className="font-medium">{row.getValue('id')}</span>,
  },
  {
    accessorKey: 'name',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Nazwa
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
  },
  {
    accessorKey: 'createdAt',
    header: 'Data utworzenia',
  },
  {
    accessorKey: 'Akcje',
    id: 'actions',
    cell: ({ row }) => <Actions data={row.original} mutate={mutate} />,
  },
]
