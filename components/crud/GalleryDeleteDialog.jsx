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

export default function GalleryDeleteDialog({ open, setOpen, data, mutate }) {
  const { trigger, isMutating } = useSWRMutation('/api/gallery', mutator)

  const handleSubmit = async () => {
    const res = await trigger({ id: undefined, data: { id: data.id }, method: 'DELETE' })
    const resData = await res.json()

    if (!res.ok) {
      toast.error(resData?.message)
    } else {
      toast.success(resData?.message)
      setOpen(false)
    }

    await mutate()
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Czy napewno usunąć obraz?</AlertDialogTitle>
          <AlertDialogDescription>
            Czy napewno chcesz usunąć obraz? To działanie jest pernamentne i nie da się go
            cofnąć.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isMutating}>Anuluj</AlertDialogCancel>
          <AlertDialogAction onClick={handleSubmit} disabled={isMutating}>
            Potwierdź
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
