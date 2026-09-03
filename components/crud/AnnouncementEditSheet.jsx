'use client'

import TextContentSheet from '@/components/crud/TextContentSheet'

export default function AnnouncementEditSheet({ open, setOpen, data, mutate }) {
  return (
    <TextContentSheet
      open={open}
      setOpen={setOpen}
      data={data}
      mutate={mutate}
      endpoint="/api/announcement"
      title="Edytuj ogłoszenie"
      description="Wprowadź zmiany w ogłoszeniu. Zapisz po dokonaniu zmian."
      successMessage="Zaktualizowano ogłoszenie pomyślnie"
    />
  )
}
