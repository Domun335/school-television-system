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
import { Textarea } from '@/components/ui/textarea'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import useSWRMutation from 'swr/mutation'
import { mutator } from '@/lib/helpers'
import { useState } from 'react'
import { toast } from 'sonner'

export default function AnnouncementEditSheet({ open, setOpen, data, mutate }) {
  const [title, setTitle] = useState(data.title)
  const [content, setContent] = useState(data.content)
  const [error, setError] = useState(null)
  const { trigger, isMutating } = useSWRMutation('/api/announcement', mutator)

  const restoreData = () => {
    setTitle(data.title)
    setContent(data.content)
    setError(null)
  }

  const handleSubmit = async () => {
    const updateData = { title, content }

    const res = await trigger({ id: data.id, data: updateData, method: 'PATCH' })
    const resData = await res.json()

    if (!res.ok) {
      setError(resData?.message)
    } else {
      toast.success(resData?.message)
      restoreData()
      setOpen(false)
    }

    await mutate()
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Edytuj aktualność</SheetTitle>
          <SheetDescription>
            Wprowadź zmiany w odpowiednie pola. Zapisz po dokonanych zmianach.
          </SheetDescription>
        </SheetHeader>

        <div className="grid flex-1 auto-rows-min gap-6 px-4">
          <Field>
            <FieldLabel>Tytuł</FieldLabel>
            <FieldContent>
              <Input
                id="title"
                placeholder="Tytuł aktualności"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isMutating}
              />
              <FieldError>
                {error?.title?.map((msg, i) => (
                  <p key={i}>{msg}</p>
                ))}
              </FieldError>
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel>Treść</FieldLabel>
            <FieldContent>
              <Textarea
                id="content"
                placeholder="Treść aktualności"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                disabled={isMutating}
              />

              <FieldError>
                {error?.content?.map((msg, i) => (
                  <p key={i}>{msg}</p>
                ))}
              </FieldError>
            </FieldContent>
          </Field>

          {error && !error.title && !error.content && (
            <p className="text-sm text-red-500 col-span-full">{error}</p>
          )}
        </div>

        <SheetFooter>
          <Button onClick={handleSubmit} disabled={isMutating}>
            {isMutating && <Spinner />}
            {isMutating ? 'Zapisywanie...' : 'Zapisz zmiany'}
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
