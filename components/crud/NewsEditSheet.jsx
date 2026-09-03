'use client'

import TextContentSheet from '@/components/crud/TextContentSheet'

export default function NewsEditSheet({ open, setOpen, data, mutate }) {
  return (
    <TextContentSheet
      open={open}
      setOpen={setOpen}
      data={data}
      mutate={mutate}
      endpoint="/api/news"
      title="Edytuj wiadomość"
      description="Wprowadź zmiany w wiadomości paska informacyjnego."
      successMessage="Zaktualizowano wiadomość pomyślnie"
    />
  )
}
