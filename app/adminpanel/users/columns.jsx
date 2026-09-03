'use client'

import { ArrowUpDown, ShieldAlert, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Actions from '@/app/adminpanel/users/actions'

export const columns = (mutate) => [
  {
    accessorKey: 'id',
    header: 'ID',
    cell: ({ row }) => (
      <span className="font-mono text-xs text-muted-foreground">{row.getValue('id')}</span>
    ),
  },
  {
    accessorKey: 'name',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="cursor-pointer"
        >
          Nazwa
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => (
      <span className="font-semibold text-foreground">{row.getValue('name')}</span>
    ),
  },
  {
    accessorKey: 'role',
    header: 'Rola',
    cell: ({ row }) => {
      const role = row.getValue('role')
      return (
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border bg-muted/50">
          {role === 'admin' ? (
            <>
              <ShieldAlert className="size-3.5 text-amber-500" />
              <span className="text-amber-600 dark:text-amber-400 font-semibold">
                Administrator
              </span>
            </>
          ) : (
            <>
              <ShieldCheck className="size-3.5 text-emerald-500" />
              <span className="text-emerald-600 dark:text-emerald-400">Edytor</span>
            </>
          )}
        </div>
      )
    },
  },
  {
    accessorKey: 'createdAt',
    header: 'Data utworzenia',
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">{row.getValue('createdAt')}</span>
    ),
  },
  {
    accessorKey: 'Akcje',
    id: 'actions',
    cell: ({ row }) => <Actions data={row.original} mutate={mutate} />,
  },
]
