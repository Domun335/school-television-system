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
          size="sm"
          className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
          title="Pogrubienie (**tekst**)"
          onClick={() => applyFormat('**', '**', 'pogrubiony tekst')}
        >
          <Bold className="size-3.5" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
          title="Kursywa (*tekst*)"
          onClick={() => applyFormat('*', '*', 'kursywa')}
        >
          <Italic className="size-3.5" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
          title="Nagłówek sekcji (### Nagłówek)"
          onClick={() => applyFormat('\n### ', '\n', 'Nagłówek sekcji')}
        >
          <Heading3 className="size-3.5" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
          title="Lista punktowana (- punkt)"
          onClick={() => applyFormat('\n- ', '\n', 'Element listy')}
        >
          <List className="size-3.5" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
          title="Wyróżnienie kolorystyczne (==tekst==)"
          onClick={() => applyFormat('==', '==', 'ważna informacja')}
        >
          <Highlighter className="size-3.5" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
          title="Odnośnik ([tekst](url))"
          onClick={() => applyFormat('[', '](https://...)', 'opis linku')}
        >
          <Link2 className="size-3.5" />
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
