'use client'

import TextContentSheet from '@/components/crud/TextContentSheet'

export default function AnnouncementCreateSheet({ open, setOpen, mutate }) {
  return (
    <TextContentSheet
      open={open}
      setOpen={setOpen}
      mutate={mutate}
      endpoint="/api/announcement"
      title="Dodaj ogłoszenie"
      description="Wprowadź tytuł oraz treść ogłoszenia. Po zatwierdzeniu pojawi się na tablicy."
      successMessage="Ogłoszenie pomyślnie utworzone"
    />
  )
}
