'use client'

import { ArrowUpDown, QrCode } from 'lucide-react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import Actions from '@/app/adminpanel/announcement/actions'

export const columns = (mutate) => [
  {
    accessorKey: 'title',
    header: 'Tytuł',
    cell: ({ row }) => (
      <div className="flex flex-col gap-1 max-w-[240px]">
        <span className="font-semibold block break-words whitespace-normal">
          {row.getValue('title')}
        </span>
        {row.original.linkUrl && (
          <span
            className="inline-flex items-center gap-1 text-[11px] text-brand font-medium bg-brand/10 px-1.5 py-0.5 rounded w-fit max-w-[220px] truncate"
            title={row.original.linkUrl}
          >
            <QrCode className="size-3 shrink-0" />
            <span className="truncate">{row.original.linkUrl}</span>
          </span>
        )}
      </div>
    ),
  },
  {
    accessorKey: 'content',
    header: 'Treść',
    cell: ({ row }) => (
      <ScrollArea className="w-56 h-20 p-2 rounded-md border text-xs">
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
          size="sm"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Data utworzenia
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
