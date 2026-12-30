'use client'

import { ArrowUpDown } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { toDateInputValue } from '@/lib/formatDate'
import Actions from '@/app/adminpanel/substitutions/actions'

function getDateBadge(dateStr, isPast) {
  if (!dateStr) return null
  const todayStr = toDateInputValue()
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const tomorrowStr = toDateInputValue(tomorrow)

  if (dateStr === todayStr) {
    return <Badge variant="default">Dzisiaj</Badge>
  }
  if (dateStr === tomorrowStr) {
    return <Badge variant="secondary">Jutro</Badge>
  }
  if (isPast) {
    return <Badge variant="outline" className="text-muted-foreground">Archiwalne</Badge>
  }
  return null
}

export const columns = (mutate) => [
  {
    accessorKey: 'date',
    header: ({ column }) => (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Data
        <ArrowUpDown data-icon="inline-end" />
      </Button>
    ),
    cell: ({ row }) => {
      const dateStr = row.original.date
      const isPast = row.original.isPast
      return (
        <div className="flex flex-col gap-1 text-xs">
          <span className={`font-mono tabular-nums ${isPast ? 'text-muted-foreground' : 'font-semibold'}`}>
            {dateStr || '—'}
          </span>
          {getDateBadge(dateStr, isPast)}
        </div>
      )
    },
  },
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
    cell: ({ row }) => {
      const room = row.getValue('room')
      return room ? (
        <Badge variant="outline" className="font-mono">
          {room}
        </Badge>
      ) : (
        <span className="text-muted-foreground/50 text-xs">—</span>
      )
    },
  },
  {
    accessorKey: 'lessonNumber',
    header: 'Lekcja / Godzina',
    cell: ({ row }) => {
      const lesson = row.original.lessonNumber
      const start = row.original.startTime
      const end = row.original.endTime
      return (
        <div className="flex flex-col gap-1 text-xs">
          {lesson && <Badge variant="secondary">Lekcja {lesson}</Badge>}
          <span className="text-muted-foreground font-mono tabular-nums">
            {start} – {end}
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
        <span className="text-muted-foreground/50 text-xs">—</span>
      )
    },
  },
  {
    accessorKey: 'Akcje',
    id: 'actions',
    cell: ({ row }) => <Actions data={row.original} mutate={mutate} />,
  },
]
