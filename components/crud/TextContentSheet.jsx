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

function TextContentForm({ data, setOpen, mutate, endpoint, successMessage }) {
  const isEdit = Boolean(data?.id)
  const [titleValue, setTitleValue] = useState(data?.title || '')
  const [contentValue, setContentValue] = useState(data?.content || '')
  const [error, setError] = useState(null)
  const { trigger, isMutating } = useSWRMutation(endpoint, mutator)

  const restoreData = () => {
    setTitleValue(data?.title || '')
    setContentValue(data?.content || '')
    setError(null)
  }

  const handleSubmit = async () => {
    if (!titleValue.trim() || !contentValue.trim()) {
      const err = {}
      if (!titleValue.trim()) err.title = ['Tytuł nie może być pusty']
      if (!contentValue.trim()) err.content = ['Treść nie może być pusta']
      setError(err)
      toast.error('Wypełnij wszystkie wymagane pola')
      return
    }

    try {
      const payload = { title: titleValue.trim(), content: contentValue.trim() }

      const res = await trigger({
        id: isEdit ? data.id : undefined,
        data: payload,
        method: isEdit ? 'PATCH' : 'POST',
      })
      const resData = await res.json()

      if (!res.ok) {
        setError(resData?.message)
        const errMsg =
          typeof resData?.message === 'string'
            ? resData.message
            : resData?.message?.title?.[0] ||
              resData?.message?.content?.[0] ||
              'Wystąpił błąd walidacji'
        toast.error(errMsg)
        return
      }

      toast.success(
        successMessage ||
          resData?.message ||
          (isEdit ? 'Zapisano zmiany pomyślnie' : 'Element pomyślnie utworzony'),
      )
      setOpen(false)
      await mutate()
    } catch (err) {
      console.error('Submit error:', err)
      toast.error('Błąd połączenia z serwerem')
    }
  }

  return (
    <>
      <div className="grid flex-1 auto-rows-min gap-6 px-4 py-2">
        <Field data-invalid={!!error?.title}>
          <div className="flex items-center justify-between">
            <FieldLabel>Tytuł</FieldLabel>
            <span className="text-[11px] text-muted-foreground">{titleValue.length}/50</span>
          </div>
          <FieldContent>
            <Input
              id="itemTitle"
              placeholder="Tytuł..."
              value={titleValue}
              maxLength={50}
              onChange={(e) => {
                setTitleValue(e.target.value)
                if (error?.title) setError((prev) => ({ ...prev, title: null }))
              }}
              disabled={isMutating}
              aria-invalid={!!error?.title}
            />
            <FieldError>
              {error?.title?.map((msg, i) => (
                <p key={i}>{msg}</p>
              ))}
            </FieldError>
          </FieldContent>
        </Field>

        <Field data-invalid={!!error?.content}>
          <div className="flex items-center justify-between">
            <FieldLabel>Treść</FieldLabel>
            <span className="text-[11px] text-muted-foreground">{contentValue.length}/600</span>
          </div>
          <FieldContent>
            <Textarea
              id="itemContent"
              placeholder="Treść (maksymalnie 600 znaków)..."
              value={contentValue}
              maxLength={600}
              onChange={(e) => {
                setContentValue(e.target.value)
                if (error?.content) setError((prev) => ({ ...prev, content: null }))
              }}
              disabled={isMutating}
              rows={5}
              aria-invalid={!!error?.content}
            />
            <FieldError>
              {error?.content?.map((msg, i) => (
                <p key={i}>{msg}</p>
              ))}
            </FieldError>
          </FieldContent>
        </Field>

        {error && typeof error === 'string' && (
          <p className="text-sm text-red-500 col-span-full">{error}</p>
        )}
      </div>

      <SheetFooter className="mt-4">
        <Button onClick={handleSubmit} disabled={isMutating}>
          {isMutating && <Spinner />}
          {isMutating
            ? isEdit
              ? 'Zapisywanie...'
              : 'Dodawanie...'
            : isEdit
              ? 'Zapisz zmiany'
              : 'Dodaj'}
        </Button>
        <SheetClose asChild>
          <Button variant="outline" onClick={restoreData} disabled={isMutating}>
            Anuluj
          </Button>
        </SheetClose>
      </SheetFooter>
    </>
  )
}

export default function TextContentSheet({
  open,
  setOpen,
  data = null,
  mutate,
  endpoint = '/api/announcement',
  title = 'Dodaj ogłoszenie',
  description = 'Wprowadź tytuł oraz treść. Po zatwierdzeniu pojawi się na tablicy.',
  successMessage,
}) {
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>

        {open && (
          <TextContentForm
            key={`${data?.id || 'new'}-${open}`}
            data={data}
            setOpen={setOpen}
            mutate={mutate}
            endpoint={endpoint}
            successMessage={successMessage}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}
