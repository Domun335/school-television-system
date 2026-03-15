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

export default function AnnouncementCreateSheet({ open, setOpen, mutate }) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [error, setError] = useState(null)
  const { trigger, isMutating } = useSWRMutation('/api/announcement', mutator)

  const restoreData = () => {
    setTitle('')
    setContent('')
    setError(null)
  }

  const handleSubmit = async () => {
    const createData = { title, content }

    const res = await trigger({ id: undefined, data: createData, method: 'POST' })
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
          <SheetTitle>Dodaj aktualność</SheetTitle>
          <SheetDescription>
            Wprowadź dane w odpowiednie pola. Potwierdź po podaniu danych.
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
            {isMutating ? 'Dodawanie aktualności...' : 'Dodaj aktualność'}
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
