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
import { Clock } from 'lucide-react'

import useSWR from 'swr'
import useSWRMutation from 'swr/mutation'
import { mutator, fetcher } from '@/lib/helpers'
import { toDateInputValue } from '@/lib/formatDate'
import { useState } from 'react'
import { toast } from 'sonner'
import { LESSON_PRESETS } from '@/lib/lessonPresets'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

function getTomorrowInputValue() {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  return toDateInputValue(tomorrow)
}

function SubstitutionEditForm({ data, setOpen, mutate }) {
  const { data: scheduleData } = useSWR('/api/lesson-schedule', fetcher)
  const availableLessons = scheduleData?.lessons || LESSON_PRESETS

  const [className, setClassName] = useState(data.className || '')
  const [teacher, setTeacher] = useState(data.teacher || '')
  const [subject, setSubject] = useState(data.subject || '')
  const [replacement, setReplacement] = useState(data.replacement || '')
  const [room, setRoom] = useState(data.room || '')
  const [date, setDate] = useState(data.date || toDateInputValue())
  const [lessonNumber, setLessonNumber] = useState(
    data.lessonNumber ? String(data.lessonNumber) : '',
  )
  const [note, setNote] = useState(data.note || '')
  const [error, setError] = useState(null)
  const { trigger, isMutating } = useSWRMutation('/api/substitution', mutator)

  const selectedLessonObj = availableLessons.find(
    (l) => String(l.lesson) === String(lessonNumber),
  )

  const restoreData = () => {
    setClassName(data.className || '')
    setTeacher(data.teacher || '')
    setSubject(data.subject || '')
    setReplacement(data.replacement || '')
    setRoom(data.room || '')
    setDate(data.date || toDateInputValue())
    setLessonNumber(data.lessonNumber ? String(data.lessonNumber) : '')
    setNote(data.note || '')
    setError(null)
  }

  const handleSubmit = async () => {
    if (!lessonNumber) {
      setError({ lessonNumber: ['Wybierz numer lekcji'] })
      toast.error('Wybierz numer lekcji dla zastępstwa')
      return
    }

    const updateData = {
      className,
      teacher,
      subject,
      replacement,
      room,
      date,
      startTime: selectedLessonObj?.startTime || data.startTime || '08:00',
      endTime: selectedLessonObj?.endTime || data.endTime || '08:45',
      lessonNumber: Number(lessonNumber),
      note,
    }

    const res = await trigger({ id: data.id, data: updateData, method: 'PATCH' })
    const resData = await res.json()

    if (!res.ok) {
      setError(resData?.message)
    } else {
      toast.success(resData?.message)
      setOpen(false)
    }

    await mutate()
  }

  return (
    <>
      <div className="grid flex-1 auto-rows-min gap-5 px-4 overflow-y-auto py-2">
        <Field>
          <FieldLabel>Klasa</FieldLabel>
          <FieldContent>
            <Input
              id="className"
              placeholder="np. 3A, 4TI"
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
              placeholder="Nauczyciel zastępowany"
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
              placeholder="np. Matematyka"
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
          <FieldLabel>Zastępstwo / Nowy przedmiot</FieldLabel>
          <FieldContent>
            <Input
              id="replacement"
              placeholder="np. Jan Kowalski (Fizyka)"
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
          <FieldLabel>Data zastępstwa</FieldLabel>
          <FieldContent>
            <div className="flex items-center gap-2">
              <Input
                id="editDate"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                disabled={isMutating}
                className="flex-1"
              />
              <Button
                type="button"
                variant={date === toDateInputValue() ? 'default' : 'outline'}
                size="sm"
                onClick={() => setDate(toDateInputValue())}
                disabled={isMutating}
                className="cursor-pointer shrink-0"
              >
                Dzisiaj
              </Button>
              <Button
                type="button"
                variant={date === getTomorrowInputValue() ? 'default' : 'outline'}
                size="sm"
                onClick={() => setDate(getTomorrowInputValue())}
                disabled={isMutating}
                className="cursor-pointer shrink-0"
              >
                Jutro
              </Button>
            </div>
            <FieldError>
              {error?.date?.map((msg, i) => (
                <p key={i}>{msg}</p>
              ))}
            </FieldError>
          </FieldContent>
        </Field>

        <Field>
          <FieldLabel>Sala (opcjonalnie)</FieldLabel>
          <FieldContent>
            <Input
              id="room"
              placeholder="np. 204 lub puste przy odwołanej lekcji"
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

        <Field data-invalid={!!error?.lessonNumber}>
          <FieldLabel>Lekcja (Godziny z dzwonków)</FieldLabel>
          <FieldContent>
            <Select value={lessonNumber} onValueChange={setLessonNumber} disabled={isMutating}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Wybierz lekcję z rozkładu..." />
              </SelectTrigger>
              <SelectContent>
                {availableLessons.map((p) => (
                  <SelectItem key={p.lesson} value={String(p.lesson)}>
                    {p.label || `Lekcja ${p.lesson} (${p.startTime} - ${p.endTime})`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {selectedLessonObj ? (
              <div className="flex items-center gap-2 mt-2 p-2.5 rounded-lg bg-muted/40 border text-xs text-muted-foreground animate-in fade-in">
                <Clock className="size-4 text-brand shrink-0" />
                <span>
                  Godziny lekcji: <strong className="text-foreground font-mono">{selectedLessonObj.startTime} – {selectedLessonObj.endTime}</strong>
                </span>
              </div>
            ) : data.startTime && data.endTime ? (
              <div className="flex items-center gap-2 mt-2 p-2 rounded-md bg-muted/30 border text-xs text-muted-foreground">
                <Clock className="size-3.5 text-brand shrink-0" />
                <span>
                  Aktualne godziny: <span className="font-mono text-foreground">{data.startTime} – {data.endTime}</span>
                </span>
              </div>
            ) : null}

            <FieldError>
              {error?.lessonNumber?.map((msg, i) => (
                <p key={i}>{msg}</p>
              ))}
            </FieldError>
          </FieldContent>
        </Field>

        <Field>
          <FieldLabel>Uwagi / Dodatkowa informacja (opcjonalnie)</FieldLabel>
          <FieldContent>
            <Input
              id="note"
              placeholder="np. Klasa zwolniona do domu, opieka w świetlicy"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={isMutating}
            />
            <FieldError>
              {error?.note?.map((msg, i) => (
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
          !error.date &&
          !error.lessonNumber &&
          !error.note && (
            <p className="text-sm text-red-500 col-span-full">
              {typeof error === 'string' ? error : 'Błąd zapisu'}
            </p>
          )}
      </div>

      <SheetFooter className="mt-4">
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
    </>
  )
}

export default function SubstitutionEditSheet({ open, setOpen, data, mutate }) {
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Edytuj zastępstwo</SheetTitle>
          <SheetDescription>
            Zmień dane zastępstwa. Godziny zostaną zsynchronizowane z wybraną lekcją.
          </SheetDescription>
        </SheetHeader>

        {open && data && (
          <SubstitutionEditForm
            key={`${data.id}-${open}`}
            data={data}
            setOpen={setOpen}
            mutate={mutate}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}
