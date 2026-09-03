'use client'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import useSWRMutation from 'swr/mutation'
import { mutator } from '@/lib/helpers'
import { toast } from 'sonner'
import { Spinner } from '@/components/ui/spinner'

export default function GenericDeleteDialog({
  open,
  setOpen,
  data,
  mutate,
  endpoint,
  title = 'Czy na pewno chcesz usunąć ten element?',
  description = 'To działanie jest trwałe i nie da się go cofnąć.',
  itemLabel,
}) {
  const { trigger, isMutating } = useSWRMutation(endpoint, mutator)

  const handleSubmit = async (e) => {
    e?.preventDefault?.()
    try {
      const res = await trigger({ id: data?.id, data: {}, method: 'DELETE' })
      const resData = await res.json()

      if (!res.ok) {
        toast.error(resData?.message || 'Wystąpił błąd podczas usuwania')
      } else {
        toast.success(resData?.message || 'Element został pomyślnie usunięty')
        setOpen(false)
        if (mutate) await mutate()
      }
    } catch (err) {
      toast.error('Wystąpił nieoczekiwany błąd')
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription className="space-y-2">
            <span>{description}</span>
            {itemLabel && (
              <span className="block font-semibold text-foreground break-all">
                „{itemLabel}”
              </span>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isMutating}>Anuluj</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleSubmit}
            disabled={isMutating}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90 cursor-pointer"
          >
            {isMutating && <Spinner className="size-4 mr-2" />}
            {isMutating ? 'Usuwanie...' : 'Potwierdź usunięcie'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
