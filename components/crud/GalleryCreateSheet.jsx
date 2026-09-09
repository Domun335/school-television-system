'use client'

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Field, FieldContent, FieldError, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import FileDropzone from '@/components/admin/FileDropzone'

import useSWRMutation from 'swr/mutation'
import { mutator } from '@/lib/helpers'
import { useState } from 'react'
import { toast } from 'sonner'

export default function GalleryCreateSheet({ open, setOpen, mutate }) {
  const [title, setTitle] = useState('')
  const [file, setFile] = useState(null)
  const [error, setError] = useState(null)

  const { trigger, isMutating } = useSWRMutation('/api/gallery', mutator)

  const restoreData = () => {
    setTitle('')
    setFile(null)
    setError(null)
  }

  const handleSubmit = async () => {
    try {
      const formData = new FormData()
      formData.append('title', title)
      if (file) {
        formData.append('file', file)
      }

      const res = await trigger({ id: undefined, data: formData, method: 'POST' })
      const resData = await res.json()

      if (!res.ok) {
        setError(resData?.message || 'Wystąpił błąd podczas dodawania')
      } else {
        toast.success(resData?.message || 'Obraz pomyślnie dodany')
        restoreData()
        setOpen(false)
        await mutate()
      }
    } catch (err) {
      console.error('Gallery add error:', err)
      toast.error('Wystąpił błąd połączenia z serwerem')
      setError('Wystąpił nieoczekiwany błąd sieci')
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Dodaj obraz do galerii</SheetTitle>
          <SheetDescription>
            Wybierz plik i ustaw parametry wyświetlania.
          </SheetDescription>
        </SheetHeader>

        <div className="grid flex-1 auto-rows-min gap-6 px-4 py-4">
          <Field>
            <FieldLabel>Tytuł</FieldLabel>
            <FieldContent>
              <Input
                id="title"
                placeholder="Tytuł obrazu (opcjonalnie)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isMutating}
              />
            </FieldContent>
          </Field>

          <Field data-invalid={!!error?.file}>
            <FieldLabel>Plik obrazu</FieldLabel>
            <FieldContent>
              <FileDropzone
                file={file}
                onFileSelect={setFile}
                accept="image/*"
                maxSizeMB={15}
                title="Wybierz plik graficzny lub przeciągnij tutaj"
                description="Obsługiwane formaty: JPG, PNG, WEBP, GIF, SVG"
                showPreview={true}
                disabled={isMutating}
              />
              <FieldError>
                {error?.file?.map((msg, i) => (
                  <p key={i}>{msg}</p>
                ))}
              </FieldError>
            </FieldContent>
          </Field>

          {error && typeof error === 'string' && <p className="text-sm text-red-500">{error}</p>}
        </div>

        <SheetFooter>
          <Button onClick={handleSubmit} disabled={isMutating || !file}>
            {isMutating && <Spinner />}
            {isMutating ? 'Dodawanie...' : 'Dodaj obraz'}
          </Button>
          <SheetClose asChild>
            <Button variant="outline" onClick={restoreData} disabled={isMutating}>
              Anuluj
            </Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
