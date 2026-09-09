'use client'

import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { LESSON_PRESETS } from '@/lib/lessonPresets'
import { Clock, Plus, Trash2, RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import useSWR from 'swr'
import { fetcher } from '@/lib/helpers'

export default function LessonScheduleDialog({ open, setOpen, onScheduleUpdated }) {
  const { data, mutate, isLoading } = useSWR(open ? '/api/lesson-schedule' : null, fetcher)
  const [lessons, setLessons] = useState([])
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (data?.lessons) {
      const timer = setTimeout(() => {
        setLessons(
          data.lessons.map((l) => ({
            lesson: l.lesson,
            startTime: l.startTime,
            endTime: l.endTime,
          })),
        )
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [data])

  const handleLessonChange = (index, field, value) => {
    setLessons((prev) => {
      const next = [...prev]
      next[index] = { ...next[index], [field]: value }
      return next
    })
  }

  const handleAddLesson = () => {
    if (lessons.length >= 15) {
      toast.error('Maksymalna liczba lekcji to 15')
      return
    }
    const nextNum = lessons.length > 0 ? Math.max(...lessons.map((l) => l.lesson)) + 1 : 1
    setLessons((prev) => [...prev, { lesson: nextNum, startTime: '17:00', endTime: '17:45' }])
  }

  const handleRemoveLesson = (index) => {
    if (lessons.length <= 1) {
      toast.error('Wymagana jest przynajmniej jedna lekcja')
      return
    }
    setLessons((prev) => prev.filter((_, i) => i !== index))
  }

  const handleResetDefaults = () => {
    setLessons(
      LESSON_PRESETS.map((l) => ({
        lesson: l.lesson,
        startTime: l.startTime,
        endTime: l.endTime,
      })),
    )
    toast.info('Przywrócono standardowe godziny dzwonków (kliknij Zapisz, aby zatwierdzić)')
  }

  const handleSave = async () => {
    const hasEmpty = lessons.some((l) => !l.startTime?.trim() || !l.endTime?.trim())
    if (hasEmpty) {
      toast.error('Wypełnij godziny rozpoczęcia i zakończenia dla wszystkich lekcji')
      return
    }

    setIsSaving(true)
    try {
      const res = await fetch('/api/lesson-schedule', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessons }),
      })

      const resData = await res.json()

      if (!res.ok) {
        toast.error(resData?.message || 'Błąd podczas zapisywania harmonogramu')
        return
      }

      toast.success('Harmonogram dzwonków został pomyślnie zaktualizowany')
      await mutate()
      if (onScheduleUpdated) onScheduleUpdated()
      setOpen(false)
    } catch (err) {
      console.error('Save schedule error:', err)
      toast.error('Nie udało się połączyć z serwerem')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col p-6 overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <Clock className="size-5 text-brand" />
            Rozkład lekcji
          </DialogTitle>
          <DialogDescription>
            Zdefiniuj stałe ramy czasowe poszczególnych lekcji w szkole. Podczas dodawania
            zastępstwa wystarczy wybrać numer lekcji.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto py-2 space-y-3 pr-1">
          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2">
              <Spinner className="size-7 text-brand" />
              <p className="text-xs text-muted-foreground">Wczytywanie harmonogramu...</p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-12 gap-3 px-3 py-1.5 bg-muted/50 rounded-lg text-xs font-semibold text-muted-foreground">
                <span className="col-span-3">Lekcja</span>
                <span className="col-span-4">Rozpoczęcie</span>
                <span className="col-span-4">Zakończenie</span>
                <span className="col-span-1 text-center">Usuń</span>
              </div>

              {lessons.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-3 items-center p-2 rounded-lg border bg-card hover:bg-muted/30 transition-colors"
                >
                  <div className="col-span-3 flex items-center gap-2">
                    <span className="inline-flex items-center justify-center size-6 rounded-full bg-brand/15 text-brand text-xs font-bold">
                      {item.lesson}
                    </span>
                    <span className="text-xs font-semibold">Lekcja {item.lesson}</span>
                  </div>

                  <div className="col-span-4">
                    <Input
                      type="time"
                      value={item.startTime}
                      onChange={(e) => handleLessonChange(idx, 'startTime', e.target.value)}
                      disabled={isSaving}
                      className="h-8 text-xs font-mono"
                    />
                  </div>

                  <div className="col-span-4">
                    <Input
                      type="time"
                      value={item.endTime}
                      onChange={(e) => handleLessonChange(idx, 'endTime', e.target.value)}
                      disabled={isSaving}
                      className="h-8 text-xs font-mono"
                    />
                  </div>

                  <div className="col-span-1 flex justify-center">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveLesson(idx)}
                      disabled={isSaving || lessons.length <= 1}
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-red-500"
                      title="Usuń lekcję"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddLesson}
              disabled={isSaving || lessons.length >= 15}
              className="gap-1.5 text-xs cursor-pointer"
            >
              <Plus className="size-3.5 text-brand" />
              Dodaj kolejną lekcję
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleResetDefaults}
              disabled={isSaving}
              className="gap-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <RotateCcw className="size-3" />
              Przywróć standardowe dzwonki
            </Button>
          </div>
        </div>

        <DialogFooter className="gap-6 border-t pt-4">
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isSaving}>
            Anuluj
          </Button>
          <Button onClick={handleSave} disabled={isSaving || isLoading} className="gap-2">
            {isSaving && <Spinner className="size-4" />}
            {isSaving ? 'Zapisywanie...' : 'Zapisz godziny dzwonków'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
