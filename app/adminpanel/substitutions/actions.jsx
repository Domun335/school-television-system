import { MoreHorizontal, Pencil, Trash } from 'lucide-react'

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'

import SubstitutionDeleteDialog from '@/components/crud/SubstitutionDeleteDialog'
import SubstitutionEditSheet from '@/components/crud/SubstitutionEditSheet'
import { useState } from 'react'

export default function Actions({ data, mutate }) {
  const [openDelete, setOpenDelete] = useState(false)
  const [openEdit, setOpenEdit] = useState(false)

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
          <DropdownMenuItem onClick={() => setOpenEdit(true)} className="cursor-pointer">
            <Pencil className="mr-2 h-5 w-5" />
            Edytuj
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setOpenDelete(true)}
            className="cursor-pointer"
          >
            <Trash className="mr-2 h-5 w-5" />
            Usuń
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <SubstitutionEditSheet
        open={openEdit}
        setOpen={setOpenEdit}
        data={data}
        mutate={mutate}
      />
      <SubstitutionDeleteDialog
        open={openDelete}
        setOpen={setOpenDelete}
        data={data}
        mutate={mutate}
      />
    </>
  )
}
