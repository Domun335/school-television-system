'use client'

import { Bold, Italic, Heading3, List, Highlighter, Link2, Eye, Edit3 } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function RichTextToolbar({ textareaRef, content, setContent, isPreview, setIsPreview }) {
  const applyFormat = (prefix, suffix = '', defaultText = '') => {
    const textarea = textareaRef?.current
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = content.substring(start, end) || defaultText

    const replacement = `${prefix}${selectedText}${suffix}`
    const newContent = content.substring(0, start) + replacement + content.substring(end)
    setContent(newContent)

    setTimeout(() => {
      textarea.focus()
      const cursorStart = start + prefix.length
      const cursorEnd = cursorStart + selectedText.length
      textarea.setSelectionRange(cursorStart, cursorEnd)
    }, 10)
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-1 p-1 bg-muted/40 rounded-t-md border border-b-0">
      <div className="flex flex-wrap items-center gap-0.5">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="size-7 text-muted-foreground hover:text-foreground"
          title="Pogrubienie (**tekst**)"
          aria-label="Pogrubienie"
          onClick={() => applyFormat('**', '**', 'pogrubiony tekst')}
        >
          <Bold />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="size-7 text-muted-foreground hover:text-foreground"
          title="Kursywa (*tekst*)"
          aria-label="Kursywa"
          onClick={() => applyFormat('*', '*', 'kursywa')}
        >
          <Italic />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="size-7 text-muted-foreground hover:text-foreground"
          title="Nagłówek sekcji (### Nagłówek)"
          aria-label="Nagłówek sekcji"
          onClick={() => applyFormat('\n### ', '\n', 'Nagłówek sekcji')}
        >
          <Heading3 />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="size-7 text-muted-foreground hover:text-foreground"
          title="Lista punktowana (- punkt)"
          aria-label="Lista punktowana"
          onClick={() => applyFormat('\n- ', '\n', 'Element listy')}
        >
          <List />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="size-7 text-muted-foreground hover:text-foreground"
          title="Wyróżnienie kolorystyczne (==tekst==)"
          aria-label="Wyróżnienie kolorystyczne"
          onClick={() => applyFormat('==', '==', 'ważna informacja')}
        >
          <Highlighter />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="size-7 text-muted-foreground hover:text-foreground"
          title="Odnośnik ([tekst](url))"
          aria-label="Wstaw link"
          onClick={() => applyFormat('[', '](https://...)', 'opis linku')}
        >
          <Link2 />
        </Button>
      </div>

      {setIsPreview && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground gap-1"
          onClick={() => setIsPreview(!isPreview)}
        >
          {isPreview ? (
            <>
              <Edit3 className="size-3.5 text-brand" />
              <span>Edycja</span>
            </>
          ) : (
            <>
              <Eye className="size-3.5 text-brand" />
              <span>Podgląd</span>
            </>
          )}
        </Button>
      )}
    </div>
  )
}
