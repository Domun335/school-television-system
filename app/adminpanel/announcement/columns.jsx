'use client'

import { ArrowUpDown, QrCode } from 'lucide-react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import Actions from '@/app/adminpanel/announcement/actions'

export const columns = (mutate) => [
  {
    accessorKey: 'title',
    header: 'Tytuł',
    cell: ({ row }) => (
      <div className="flex flex-col gap-1.5 max-w-[260px]">
        <span className="font-semibold break-words whitespace-normal">
          {row.getValue('title')}
        </span>
        {row.original.linkUrl && (
          <Badge variant="outline" className="w-fit max-w-[240px]" title={row.original.linkUrl}>
            <QrCode />
            <span className="truncate">{row.original.linkUrl}</span>
          </Badge>
        )}
      </div>
    ),
  },
  {
    accessorKey: 'content',
    header: 'Treść',
    cell: ({ row }) => (
      <ScrollArea className="w-64 h-20 p-2 rounded-md border text-xs">
        <p className="wrap-break-word whitespace-pre-wrap">{row.getValue('content')}</p>
      </ScrollArea>
    ),
  },
  {
    accessorKey: 'expiresAt',
    header: 'Widoczność na TV',
    cell: ({ row }) => {
      const expiresAt = row.original.expiresAt
      const isExpired = row.original.isExpired
      if (!expiresAt) {
        return <Badge variant="secondary">Bezterminowo</Badge>
      }
      if (isExpired) {
        return <Badge variant="outline" className="text-muted-foreground">Wygasło ({expiresAt})</Badge>
      }
      return <Badge variant="default">Do {expiresAt}</Badge>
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
