import { MoreHorizontal, Trash } from 'lucide-react'

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'

import GenericDeleteDialog from '@/components/admin/GenericDeleteDialog'
import { useState } from 'react'

export default function Actions({ data, mutate }) {
  const [openDelete, setOpenDelete] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0 cursor-pointer">
            <span className="sr-only">Otwórz menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => setOpenDelete(true)} className="cursor-pointer">
            <Trash className="mr-2 h-5 w-5" />
            Usuń
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <GenericDeleteDialog
        open={openDelete}
        setOpen={setOpenDelete}
        data={data}
        mutate={mutate}
        endpoint="/api/gallery"
        title="Czy na pewno usunąć obraz z galerii?"
        description="Czy na pewno chcesz usunąć ten obraz? Zostanie on trwale usunięty z serwera i nie pojawi się już na tablicy."
        itemLabel={data?.title || data?.path}
      />
    </>
  )
}
