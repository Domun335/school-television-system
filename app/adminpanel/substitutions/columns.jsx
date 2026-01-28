'use client'

import { ArrowUpDown } from 'lucide-react'

import { Button } from '@/components/ui/button'

import Actions from '@/app/adminpanel/substitutions/actions'

export const columns = (mutate) => [
  {
    accessorKey: 'id',
    header: 'ID',
    cell: ({ row }) => <span className="font-medium">{row.getValue('id')}</span>,
  },
  {
    accessorKey: 'className',
    header: 'Klasa',
  },
  {
    accessorKey: 'teacher',
    header: 'Nauczyciel',
  },
  {
    accessorKey: 'subject',
    header: 'Przedmiot',
  },
  {
    accessorKey: 'replacement',
    header: 'Zastępowany przedmiot',
  },
  {
    accessorKey: 'room',
    header: 'Sala',
  },
  {
    accessorKey: 'startTime',
    header: 'Godzina rozpoczęcia',
  },
  {
    accessorKey: 'endTime',
    header: 'Godzina zakończenia',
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
