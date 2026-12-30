'use client'

import { useRef, useState } from 'react'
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
import RichTextToolbar from '@/components/ui/RichTextToolbar'
import FormattedContent from '@/components/display/FormattedContent'
import { CalendarOff, Link2, QrCode, X } from 'lucide-react'

import useSWRMutation from 'swr/mutation'
import { mutator } from '@/lib/helpers'
import { toast } from 'sonner'

function TextContentForm({ data, setOpen, mutate, endpoint, successMessage }) {
  const isEdit = Boolean(data?.id)
  const isAnnouncement = endpoint.includes('announcement')
  const [titleValue, setTitleValue] = useState(data?.title || '')
  const [contentValue, setContentValue] = useState(data?.content || '')
  const [linkUrlValue, setLinkUrlValue] = useState(data?.linkUrl || '')
  const [expiresAtValue, setExpiresAtValue] = useState(data?.expiresAt || '')
  const [isPreview, setIsPreview] = useState(false)
  const [error, setError] = useState(null)
  const textareaRef = useRef(null)
  const { trigger, isMutating } = useSWRMutation(endpoint, mutator)

  const restoreData = () => {
    setTitleValue(data?.title || '')
    setContentValue(data?.content || '')
    setLinkUrlValue(data?.linkUrl || '')
    setExpiresAtValue(data?.expiresAt || '')
    setIsPreview(false)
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
      const payload = {
        title: titleValue.trim(),
        content: contentValue.trim(),
      }

      if (isAnnouncement) {
        payload.linkUrl = linkUrlValue.trim()
        payload.expiresAt = expiresAtValue
      }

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
              resData?.message?.linkUrl?.[0] ||
              resData?.message?.expiresAt?.[0] ||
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

  const maxLen = isAnnouncement ? 1000 : 600

  return (
    <>
      <div className="grid flex-1 auto-rows-min gap-5 px-4 py-2 overflow-y-auto">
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
            <span className="text-[11px] text-muted-foreground">
              {contentValue.length}/{maxLen}
            </span>
          </div>
          <FieldContent>
            {isAnnouncement && (
              <RichTextToolbar
                textareaRef={textareaRef}
                content={contentValue}
                setContent={setContentValue}
                isPreview={isPreview}
                setIsPreview={setIsPreview}
              />
            )}

            {isPreview && isAnnouncement ? (
              <div className="min-h-[140px] max-h-[220px] overflow-y-auto rounded-b-md border bg-muted/20 p-3 text-sm">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">
                  Podgląd sformatowanej treści:
                </p>
                <FormattedContent content={contentValue || '*Brak treści do wyświetlenia*'} />
              </div>
            ) : (
              <Textarea
                ref={textareaRef}
                id="itemContent"
                placeholder="Treść ogłoszenia (możesz używać formatowania Markdown)..."
                value={contentValue}
                maxLength={maxLen}
                onChange={(e) => {
                  setContentValue(e.target.value)
                  if (error?.content) setError((prev) => ({ ...prev, content: null }))
                }}
                disabled={isMutating}
                rows={5}
                className={isAnnouncement ? 'rounded-t-none border-t-0' : ''}
                aria-invalid={!!error?.content}
              />
            )}
            <FieldError>
              {error?.content?.map((msg, i) => (
                <p key={i}>{msg}</p>
              ))}
            </FieldError>
          </FieldContent>
        </Field>

        {isAnnouncement && (
          <Field data-invalid={!!error?.expiresAt}>
            <div className="flex items-center justify-between">
              <FieldLabel className="flex items-center gap-1.5">
                <CalendarOff className="size-3.5 text-brand" />
                <span>Wyświetlaj do dnia</span>
              </FieldLabel>
              <span className="text-[11px] text-muted-foreground">Opcjonalnie</span>
            </div>
            <FieldContent>
              <div className="flex items-center gap-2">
                <Input
                  id="itemExpiresAt"
                  type="date"
                  value={expiresAtValue}
                  onChange={(e) => {
                    setExpiresAtValue(e.target.value)
                    if (error?.expiresAt) setError((prev) => ({ ...prev, expiresAt: null }))
                  }}
                  disabled={isMutating}
                  className="flex-1"
                  aria-invalid={!!error?.expiresAt}
                />
                {expiresAtValue && (
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setExpiresAtValue('')}
                    disabled={isMutating}
                    className="cursor-pointer shrink-0"
                    title="Wyczyść datę (bezterminowo)"
                  >
                    <X className="size-4" />
                  </Button>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">
                Po tym dniu ogłoszenie samo zniknie z ekranów TV. Puste pole = bezterminowo.
              </p>
              <FieldError>
                {error?.expiresAt?.map((msg, i) => (
                  <p key={i}>{msg}</p>
                ))}
              </FieldError>
            </FieldContent>
          </Field>
        )}

        {isAnnouncement && (
          <Field data-invalid={!!error?.linkUrl}>
            <div className="flex items-center justify-between">
              <FieldLabel className="flex items-center gap-1.5">
                <QrCode className="size-3.5 text-brand" />
                <span>Link do ogłoszenia (Kod QR na TV)</span>
              </FieldLabel>
              <span className="text-[11px] text-muted-foreground">Opcjonalnie</span>
            </div>
            <FieldContent>
              <div className="relative">
                <Link2 className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
                <Input
                  id="itemLinkUrl"
                  placeholder="https://twoja-szkola.pl/konkurs"
                  value={linkUrlValue}
                  onChange={(e) => {
                    setLinkUrlValue(e.target.value)
                    if (error?.linkUrl) setError((prev) => ({ ...prev, linkUrl: null }))
                  }}
                  disabled={isMutating}
                  className="pl-8"
                  aria-invalid={!!error?.linkUrl}
                />
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">
                Jeśli podasz link, na ekranie TV w rogu ogłoszenia wyświetli się dynamiczny kod QR
                do zeskanowania smartfonem.
              </p>
              <FieldError>
                {error?.linkUrl?.map((msg, i) => (
                  <p key={i}>{msg}</p>
                ))}
              </FieldError>
            </FieldContent>
          </Field>
        )}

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
      <SheetContent className="sm:max-w-md flex flex-col">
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
