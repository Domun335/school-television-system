'use client'

import { useState, useRef } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { getLessonTimes } from '@/lib/lessonPresets'
import FileDropzone from '@/components/admin/FileDropzone'
import { UploadCloud, CheckCircle2, AlertTriangle, FileText } from 'lucide-react'
import { toast } from 'sonner'
import useSWR from 'swr'
import { fetcher } from '@/lib/helpers'

export default function SubstitutionCsvImportDialog({ open, setOpen, mutate }) {
  const { data: scheduleData } = useSWR(open ? '/api/lesson-schedule' : null, fetcher)
  const scheduleLessons = scheduleData?.lessons || []

  const [file, setFile] = useState(null)
  const [parsedRows, setParsedRows] = useState([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  const resetState = () => {
    setFile(null)
    setParsedRows([])
    setIsProcessing(false)
    setIsUploading(false)
  }

  const handleClose = (isOpen) => {
    if (!isUploading) {
      setOpen(isOpen)
      if (!isOpen) resetState()
    }
  }

  const detectDelimiter = (line) => {
    const commas = (line.match(/,/g) || []).length
    const semicolons = (line.match(/;/g) || []).length
    const tabs = (line.match(/\t/g) || []).length

    if (semicolons > commas && semicolons > tabs) return ';'
    if (tabs > commas && tabs > semicolons) return '\t'
    return ','
  }

  const parseCsvText = (text) => {
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0)

    if (lines.length < 2) {
      toast.error('Plik CSV musi zawierać nagłówek i przynajmniej jeden wiersz danych.')
      return []
    }

    const delimiter = detectDelimiter(lines[0])
    const headers = lines[0].split(delimiter).map((h) =>
      h
        .replace(/^["']|["']$/g, '')
        .trim()
        .toLowerCase(),
    )

    const normalizeHeader = (h) => {
      if (/klas/i.test(h)) return 'className'
      if (/naucz/i.test(h)) return 'teacher'
      if (/przedm/i.test(h)) return 'subject'
      if (/zast/i.test(h)) return 'replacement'
      if (/sal/i.test(h)) return 'room'
      if (/lekcj|godz\.?\s*lek/i.test(h)) return 'lessonNumber'
      if (/od|pocz|start/i.test(h)) return 'startTime'
      if (/do|kon|end/i.test(h)) return 'endTime'
      if (/uwag|notatk|info/i.test(h)) return 'note'
      if (/dat/i.test(h)) return 'date'
      return h
    }

    const headerKeys = headers.map(normalizeHeader)

    const rows = []

    for (let i = 1; i < lines.length; i++) {
      const rawCols = lines[i].split(delimiter).map((col) => col.replace(/^["']|["']$/g, '').trim())

      if (rawCols.every((c) => !c)) continue

      const rowObj = {}
      headerKeys.forEach((key, idx) => {
        rowObj[key] = rawCols[idx] || ''
      })

      const lessonNum = parseInt(rowObj.lessonNumber, 10)
      if (!isNaN(lessonNum) && lessonNum > 0) {
        rowObj.lessonNumber = lessonNum
        const times =
          scheduleLessons.find((l) => l.lesson === lessonNum) || getLessonTimes(lessonNum)
        if (times) {
          if (!rowObj.startTime) rowObj.startTime = times.startTime
          if (!rowObj.endTime) rowObj.endTime = times.endTime
        }
      } else {
        rowObj.lessonNumber = null
      }

      const isValid =
        Boolean(rowObj.className) &&
        Boolean(rowObj.teacher) &&
        Boolean(rowObj.subject) &&
        Boolean(rowObj.replacement) &&
        Boolean(rowObj.room) &&
        Boolean(rowObj.startTime) &&
        Boolean(rowObj.endTime)

      rows.push({
        ...rowObj,
        isValid,
        id: `row-${i}`,
      })
    }

    return rows
  }

  const handleFileSelect = (selectedFile) => {
    if (!selectedFile) {
      resetState()
      return
    }

    setFile(selectedFile)
    setIsProcessing(true)

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const text = event.target?.result || ''
        const rows = parseCsvText(text)
        setParsedRows(rows)
      } catch (err) {
        console.error('CSV parse error:', err)
        toast.error('Błąd podczas przetwarzania pliku CSV.')
      } finally {
        setIsProcessing(false)
      }
    }
    reader.onerror = () => {
      toast.error('Nie udało się odczytać pliku.')
      setIsProcessing(false)
    }
    reader.readAsText(selectedFile, 'UTF-8')
  }

  const validCount = parsedRows.filter((r) => r.isValid).length
  const invalidCount = parsedRows.length - validCount

  const handleImportSubmit = async () => {
    const validRows = parsedRows.filter((r) => r.isValid)
    if (validRows.length === 0) {
      toast.error('Brak poprawnych wierszy do zaimportowania.')
      return
    }

    setIsUploading(true)
    try {
      const res = await fetch('/api/substitution/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ substitutions: validRows }),
      })

      const data = await res.json()

      if (res.ok) {
        toast.success(data.message || `Pomyślnie zaimportowano ${validRows.length} zastępstw.`)
        await mutate()
        handleClose(false)
      } else {
        toast.error(data.message || 'Wystąpił błąd podczas importu.')
      }
    } catch (err) {
      console.error('Import submit error:', err)
      toast.error('Nie udało się połączyć z serwerem.')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[85vh] flex flex-col p-6 overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <FileText className="size-5 text-brand" />
            Import zastępstw z pliku CSV
          </DialogTitle>
          <DialogDescription>
            Wybierz plik CSV wyeksportowany z arkusza kalkulacyjnego (np. Excel, Google Sheets).
            Format kolumn: Klasa, Nauczyciel, Przedmiot, Zastępca, Sala, Lekcja (lub Od, Do), Uwagi.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto overflow-x-hidden space-y-4 py-2 px-1">
          <FileDropzone
            file={file}
            onFileSelect={handleFileSelect}
            accept=".csv,.txt"
            maxSizeMB={10}
            title="Kliknij, aby wybrać plik CSV lub przeciągnij tutaj"
            description="Obsługiwane kodowanie UTF-8, separatory: przecinek (,) lub średnik (;)"
            disabled={isUploading || isProcessing}
          />

          {file && (
            <div className="space-y-4">
              {isProcessing ? (
                <div className="py-12 flex flex-col items-center justify-center gap-2">
                  <Spinner className="size-6 text-brand" />
                  <p className="text-sm text-muted-foreground">Przetwarzanie danych CSV...</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-4 text-xs font-medium">
                    <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="size-4" />
                      Poprawne wiersze: {validCount}
                    </span>
                    {invalidCount > 0 && (
                      <span className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                        <AlertTriangle className="size-4" />
                        Niekompletne (zostaną pominięte): {invalidCount}
                      </span>
                    )}
                  </div>

                  <div className="rounded-md border overflow-x-auto max-h-[360px]">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-muted/60 sticky top-0 border-b">
                        <tr>
                          <th className="p-2 font-medium">Status</th>
                          <th className="p-2 font-medium">Klasa</th>
                          <th className="p-2 font-medium">Nauczyciel</th>
                          <th className="p-2 font-medium">Przedmiot</th>
                          <th className="p-2 font-medium">Zastępstwo</th>
                          <th className="p-2 font-medium">Sala</th>
                          <th className="p-2 font-medium">Lekcja / Czas</th>
                          <th className="p-2 font-medium">Uwagi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {parsedRows.slice(0, 50).map((row, idx) => (
                          <tr
                            key={row.id || idx}
                            className={
                              row.isValid
                                ? 'hover:bg-muted/30'
                                : 'bg-red-500/10 text-red-700 dark:text-red-300'
                            }
                          >
                            <td className="p-2 whitespace-nowrap">
                              {row.isValid ? (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                                  OK
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-red-500/20 text-red-700 dark:text-red-300">
                                  Brak pól
                                </span>
                              )}
                            </td>
                            <td className="p-2 font-medium">{row.className || '—'}</td>
                            <td className="p-2">{row.teacher || '—'}</td>
                            <td className="p-2">{row.subject || '—'}</td>
                            <td className="p-2">{row.replacement || '—'}</td>
                            <td className="p-2">{row.room || '—'}</td>
                            <td className="p-2 whitespace-nowrap">
                              {row.lessonNumber ? `Lekcja ${row.lessonNumber} • ` : ''}
                              {row.startTime && row.endTime
                                ? `${row.startTime} - ${row.endTime}`
                                : '—'}
                            </td>
                            <td className="p-2 text-muted-foreground truncate max-w-[150px]">
                              {row.note || '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {parsedRows.length > 50 && (
                    <p className="text-[11px] text-muted-foreground text-center">
                      Pokazano 50 z {parsedRows.length} wierszy podglądu.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="gap-6 mt-4">
          <Button variant="outline" onClick={() => handleClose(false)} disabled={isUploading}>
            Anuluj
          </Button>
          <Button
            onClick={handleImportSubmit}
            disabled={isUploading || validCount === 0 || isProcessing}
            className="gap-2"
          >
            {isUploading && <Spinner className="size-4" />}
            {isUploading ? 'Importowanie...' : `Zatwierdź i importuj (${validCount})`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
