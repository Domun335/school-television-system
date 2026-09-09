'use client'

import { ArrowUpDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Actions from '@/app/adminpanel/substitutions/actions'

export const columns = (mutate) => [
  {
    accessorKey: 'className',
    header: 'Klasa',
    cell: ({ row }) => <span className="font-semibold">{row.getValue('className')}</span>,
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
    header: 'Zastępstwo',
  },
  {
    accessorKey: 'room',
    header: 'Sala',
    cell: ({ row }) => (
      <span className="font-mono bg-muted/60 px-1.5 py-0.5 rounded text-xs">
        {row.getValue('room')}
      </span>
    ),
  },
  {
    accessorKey: 'lessonNumber',
    header: 'Lekcja / Godzina',
    cell: ({ row }) => {
      const lesson = row.original.lessonNumber
      const start = row.original.startTime
      const end = row.original.endTime
      return (
        <div className="flex flex-col gap-0.5 text-xs">
          {lesson && (
            <span className="inline-flex w-fit items-center px-1.5 py-0.2 rounded font-medium bg-brand/15 text-brand">
              Lekcja {lesson}
            </span>
          )}
          <span className="text-muted-foreground">
            {start} - {end}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: 'note',
    header: 'Uwagi',
    cell: ({ row }) => {
      const note = row.original.note
      return note ? (
        <span className="text-xs text-muted-foreground max-w-[200px] truncate block" title={note}>
          {note}
        </span>
      ) : (
        <span className="text-muted-foreground/40 text-xs">—</span>
      )
    },
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Data dodania
          <ArrowUpDown className="ml-2 h-3.5 w-3.5" />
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
