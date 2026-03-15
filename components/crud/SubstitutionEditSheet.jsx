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

export default function SubstitutionEditSheet({ open, setOpen, data, mutate }) {
  const [className, setClassName] = useState(data.className)
  const [teacher, setTeacher] = useState(data.teacher)
  const [subject, setSubject] = useState(data.subject)
  const [replacement, setReplacement] = useState(data.replacement)
  const [room, setRoom] = useState(data.room)
  const [startTime, setStartTime] = useState(data.startTime)
  const [endTime, setEndTime] = useState(data.endTime)
  const [error, setError] = useState(null)
  const { trigger, isMutating } = useSWRMutation('/api/substitution', mutator)

  const restoreData = () => {
    setClassName(data.className)
    setTeacher(data.teacher)
    setSubject(data.subject)
    setReplacement(data.replacement)
    setRoom(data.room)
    setStartTime(data.startTime)
    setEndTime(data.endTime)
    setError(null)
  }

  const handleSubmit = async () => {
    const updateData = {
      className,
      teacher,
      subject,
      replacement,
      room,
      startTime,
      endTime,
    }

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
          <SheetTitle>Edytuj zastępstwo</SheetTitle>
          <SheetDescription>
            Wprowadź zmiany w odpowiednie pola. Zapisz po dokonanych zmianach.
          </SheetDescription>
        </SheetHeader>

        <div className="grid flex-1 auto-rows-min gap-6 px-4">
          <Field>
            <FieldLabel>Klasa</FieldLabel>
            <FieldContent>
              <Input
                id="className"
                placeholder="Klasa zastępstwa"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                disabled={isMutating}
              />
              <FieldError>
                {error?.className?.map((msg, i) => (
                  <p key={i}>{msg}</p>
                ))}
              </FieldError>
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel>Nauczyciel</FieldLabel>
            <FieldContent>
              <Input
                id="teacher"
                placeholder="Nauczyciel zastępujący"
                value={teacher}
                onChange={(e) => setTeacher(e.target.value)}
                disabled={isMutating}
              />
              <FieldError>
                {error?.teacher?.map((msg, i) => (
                  <p key={i}>{msg}</p>
                ))}
              </FieldError>
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel>Przedmiot</FieldLabel>
            <FieldContent>
              <Input
                id="subject"
                placeholder="Przedmiot zastępstwa"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                disabled={isMutating}
              />
              <FieldError>
                {error?.subject?.map((msg, i) => (
                  <p key={i}>{msg}</p>
                ))}
              </FieldError>
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel>Zastępowany przedmiot</FieldLabel>
            <FieldContent>
              <Input
                id="replacement"
                placeholder="Zastępowany przedmiot"
                value={replacement}
                onChange={(e) => setReplacement(e.target.value)}
                disabled={isMutating}
              />
              <FieldError>
                {error?.replacement?.map((msg, i) => (
                  <p key={i}>{msg}</p>
                ))}
              </FieldError>
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel>Sala</FieldLabel>
            <FieldContent>
              <Input
                id="room"
                placeholder="Sala zastępstwa"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                disabled={isMutating}
              />
              <FieldError>
                {error?.room?.map((msg, i) => (
                  <p key={i}>{msg}</p>
                ))}
              </FieldError>
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel>Godzina rozpoczęcia</FieldLabel>
            <FieldContent>
              <Input
                id="startTime"
                placeholder="Godzina rozpoczęcia"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                disabled={isMutating}
              />
              <FieldError>
                {error?.startTime?.map((msg, i) => (
                  <p key={i}>{msg}</p>
                ))}
              </FieldError>
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel>Godzina zakończenia</FieldLabel>
            <FieldContent>
              <Input
                id="className"
                placeholder="Godzina zakończenia"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                disabled={isMutating}
              />
              <FieldError>
                {error?.endTime?.map((msg, i) => (
                  <p key={i}>{msg}</p>
                ))}
              </FieldError>
            </FieldContent>
          </Field>

          {error &&
            !error.className &&
            !error.teacher &&
            !error.subject &&
            !error.replacement &&
            !error.room &&
            !error.startTime &&
            !error.endTime && (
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
