'use client'

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Field, FieldLabel, FieldContent } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import FileDropzone from '@/components/admin/FileDropzone'
import { CheckCircle2, Info } from 'lucide-react'

import useSWR from 'swr'
import useSWRMutation from 'swr/mutation'

import { fetcher, mutator } from '@/lib/helpers'
import { useState } from 'react'
import { toast } from 'sonner'

const CONTENT_CONFIGS = {
  presentation: {
    label: 'Prezentacja PDF',
    accept: '.pdf,application/pdf',
    maxSizeMB: 25,
    title: 'Wybierz prezentację PDF lub przeciągnij tutaj',
    description: 'Obsługiwany format: plik PDF (do 25 MB)',
    showPreview: false,
  },
  image: {
    label: 'Obraz',
    accept: 'image/*',
    maxSizeMB: 15,
    title: 'Wybierz plik graficzny lub przeciągnij tutaj',
    description: 'Obsługiwane formaty: JPG, PNG, WEBP, GIF, SVG (do 15 MB)',
    showPreview: true,
  },
  video: {
    label: 'Film wideo',
    accept: '.mp4,.webm,.ogg,video/*',
    maxSizeMB: 200,
    title: 'Wybierz plik wideo lub przeciągnij tutaj',
    description: 'Obsługiwane formaty: MP4, WebM, OGG (do 200 MB)',
    showPreview: false,
  },
}

function CenterContentForm({ typ, centerContent, mutate }) {
  const { trigger, isMutating } = useSWRMutation('/api/centerContent', mutator)
  const [file, setFile] = useState(null)
  const [time, setTime] = useState(centerContent?.timePerSlide || 10)
  const [error, setError] = useState(null)

  const config = CONTENT_CONFIGS[typ]

  const handleSubmit = async () => {
    const formData = new FormData()
    if (file) formData.append('file', file)
    formData.append('typ', typ)
    formData.append('timePerSlide', Number(time))

    const res = await trigger({
      id: undefined,
      data: formData,
      method: 'PATCH',
    })

    if (!res.ok) {
      const resData = await res.json()
      setError(resData?.message || 'Coś poszło nie tak')
      return
    }

    toast.success('Zapisano ustawienia dla wybranego typu')
    setError(null)
    setFile(null)
    await mutate()
  }

  const restoreData = () => {
    setTime(centerContent?.timePerSlide || 10)
    setFile(null)
    setError(null)
  }

  if (typ === 'none') {
    return (
      <div className="py-8 text-center space-y-2 text-muted-foreground">
        <Info className="size-8 mx-auto text-muted-foreground/60" />
        <p className="text-sm font-medium">Treść centralna jest wyłączona</p>
        <p className="text-xs">Na ekranie telewizora centralny obszar pozostanie pusty.</p>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-4 pt-2">
        {typ === 'presentation' && (
          <Field>
            <FieldLabel>Czas wyświetlania slajdu (sekundy)</FieldLabel>
            <FieldContent>
              <Input
                type="number"
                min={1}
                max={300}
                value={time}
                onChange={(e) => setTime(e.target.value)}
                disabled={isMutating}
              />
            </FieldContent>
          </Field>
        )}

        <Field>
          <FieldLabel>Plik dla: {config?.label || typ}</FieldLabel>
          <FieldContent>
            <FileDropzone
              file={file}
              onFileSelect={setFile}
              accept={config?.accept}
              maxSizeMB={config?.maxSizeMB}
              title={config?.title}
              description={config?.description}
              showPreview={config?.showPreview}
              disabled={isMutating}
            />
          </FieldContent>
        </Field>

        {centerContent?.path && (
          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/40 border text-xs text-muted-foreground break-all">
            <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
            <span>
              Aktywny plik w systemie: <strong className="text-foreground font-mono">{centerContent.path}</strong>
            </span>
          </div>
        )}

        {error && <p className="text-xs text-red-500 animate-in fade-in">{error}</p>}
      </div>

      <CardFooter className="flex gap-3 px-0 pt-6">
        <Button
          className="flex-1 cursor-pointer"
          onClick={handleSubmit}
          disabled={isMutating}
        >
          {isMutating && <Spinner className="size-4 mr-2" />}
          {isMutating ? 'Zapisywanie...' : 'Zapisz zmiany'}
        </Button>
        <Button
          variant="outline"
          className="cursor-pointer"
          onClick={restoreData}
          disabled={isMutating}
        >
          Resetuj
        </Button>
      </CardFooter>
    </>
  )
}

export default function AdminCenterContent() {
  const [typ, setTyp] = useState('presentation')

  const {
    data: centerContent,
    isLoading,
    mutate,
  } = useSWR(`/api/centerContent?typ=${typ}`, fetcher)

  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4">
      <Card className="w-full max-w-lg rounded-2xl shadow-lg border">
        <CardHeader className="text-center">
          <CardTitle>Ustawienia treści centralnej</CardTitle>
          <CardDescription>
            Każdy typ treści (prezentacja PDF, obraz, film) posiada swoje własne pliki i niezależne ustawienia.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <Field>
            <FieldLabel>Wybierz typ do edycji</FieldLabel>
            <FieldContent>
              <Select value={typ} onValueChange={setTyp}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Brak</SelectItem>
                  <SelectItem value="presentation">Prezentacja PDF</SelectItem>
                  <SelectItem value="image">Obraz</SelectItem>
                  <SelectItem value="video">Film wideo</SelectItem>
                </SelectContent>
              </Select>
            </FieldContent>
          </Field>

          {isLoading ? (
            <div className="flex justify-center p-8">
              <Spinner className="size-8 text-brand" />
            </div>
          ) : (
            <CenterContentForm
              key={`${typ}-${centerContent?.id || 'new'}`}
              typ={typ}
              centerContent={centerContent}
              mutate={mutate}
            />
          )}
        </CardContent>
      </Card>
    </main>
  )
}
