'use client'

import { ArrowUpDown, ShieldAlert, ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import Actions from '@/app/adminpanel/users/actions'

export const columns = (mutate) => [
  {
    accessorKey: 'name',
    header: ({ column }) => (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        className="cursor-pointer"
      >
        Nazwa
        <ArrowUpDown data-icon="inline-end" />
      </Button>
    ),
    cell: ({ row }) => (
      <span className="font-semibold text-foreground">{row.getValue('name')}</span>
    ),
  },
  {
    accessorKey: 'role',
    header: 'Rola',
    cell: ({ row }) => {
      const role = row.getValue('role')
      return role === 'admin' ? (
        <Badge variant="default">
          <ShieldAlert />
          Administrator
        </Badge>
      ) : (
        <Badge variant="secondary">
          <ShieldCheck />
          Edytor
        </Badge>
      )
    },
  },
  {
    accessorKey: 'createdAt',
    header: 'Data utworzenia',
    cell: ({ row }) => (
      <span className="text-xs text-muted-foreground tabular-nums">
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
