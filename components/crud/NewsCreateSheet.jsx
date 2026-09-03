'use client'

import TextContentSheet from '@/components/crud/TextContentSheet'

export default function NewsCreateSheet({ open, setOpen, mutate }) {
  return (
    <TextContentSheet
      open={open}
      setOpen={setOpen}
      mutate={mutate}
      endpoint="/api/news"
      title="Dodaj wiadomość"
      description="Wprowadź treść wiadomości dla paska informacyjnego."
      successMessage="Wiadomość pomyślnie utworzona"
    />
  )
}
