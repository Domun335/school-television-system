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
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Field, FieldLabel, FieldContent, FieldGroup } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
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
      setError(resData?.message || 'Nie udało się zapisać zmian')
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
      <div className="py-8 text-center flex flex-col items-center gap-2 text-muted-foreground">
        <Info className="size-8 text-muted-foreground/60" />
        <p className="text-sm font-medium text-foreground">Treść centralna jest wyłączona</p>
        <p className="text-xs">Na ekranie telewizora centralny obszar pozostanie pusty.</p>
      </div>
    )
  }

  return (
    <>
      <FieldGroup className="gap-5 pt-2">
        {typ === 'presentation' && (
          <Field>
            <FieldLabel htmlFor="timePerSlide">Czas wyświetlania slajdu (sekundy)</FieldLabel>
            <FieldContent>
              <Input
                id="timePerSlide"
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
          <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/40 border text-xs text-muted-foreground break-all">
            <CheckCircle2 className="size-4 text-brand shrink-0" />
            <span>
              Aktualny plik:{' '}
              <strong className="text-foreground font-mono">{centerContent.path}</strong>
            </span>
          </div>
        )}

        {error && <p className="text-xs text-destructive">{error}</p>}
      </FieldGroup>

      <CardFooter className="flex gap-3 px-0 pt-6">
        <Button className="flex-1 cursor-pointer" onClick={handleSubmit} disabled={isMutating}>
          {isMutating && <Spinner data-icon="inline-start" />}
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
    <main className="w-full flex flex-col gap-6 pb-12">
      <AdminPageHeader
        title="Treść centralna"
        description="Wgraj prezentację PDF, plakat lub zapętlony film wideo do głównego obszaru ekranu TV."
      />

      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle className="text-base">Konfiguracja materiału</CardTitle>
          <CardDescription>
            Każdy typ treści (PDF, obraz, wideo) przechowuje własny plik i ustawienia.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-5">
          <Field>
            <FieldLabel htmlFor="center-typ">Wybierz typ do edycji</FieldLabel>
            <FieldContent>
              <Select value={typ} onValueChange={setTyp}>
                <SelectTrigger id="center-typ" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="none">Brak</SelectItem>
                    <SelectItem value="presentation">Prezentacja PDF</SelectItem>
                    <SelectItem value="image">Obraz</SelectItem>
                    <SelectItem value="video">Film wideo</SelectItem>
                  </SelectGroup>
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
