import React from 'react'

function renderInline(text) {
  if (!text) return null

  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|==[^=]+==|\[[^\]]+\]\([^)]+\))/g
  const parts = text.split(regex)

  return parts.map((part, index) => {
    if (!part) return null

    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={index} className="font-bold text-white">
          {part.slice(2, -2)}
        </strong>
      )
    }

    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={index} className="italic text-zinc-200">
          {part.slice(1, -1)}
        </em>
      )
    }

    if (part.startsWith('==') && part.endsWith('==')) {
      return (
        <mark
          key={index}
          className="bg-brand/20 text-brand border border-brand/35 px-1.5 py-0.5 rounded-sm font-semibold inline-block my-0.5"
        >
          {part.slice(2, -2)}
        </mark>
      )
    }

    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (linkMatch) {
      let safeHref = null
      try {
        const parsed = new URL(linkMatch[2].trim())
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
          safeHref = parsed.toString()
        }
      } catch {
        safeHref = null
      }

      if (!safeHref) {
        return <span key={index}>{linkMatch[1]}</span>
      }

      return (
        <a
          key={index}
          href={safeHref}
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand underline hover:text-brand-light font-medium"
        >
          {linkMatch[1]}
        </a>
      )
    }

    return <span key={index}>{part}</span>
  })
}

export default function FormattedContent({ content, className = '', size = 'compact' }) {
  if (!content) return null

  const isTv = size === 'tv'
  const headerClass = isTv
    ? 'text-xl xl:text-2xl font-bold text-brand my-2 tracking-tight'
    : 'text-base font-bold text-brand my-1.5 tracking-tight'
  const paragraphClass = isTv
    ? 'text-zinc-200 text-lg xl:text-xl leading-relaxed my-1'
    : 'text-foreground/90 text-sm leading-relaxed my-1'
  const listItemClass = isTv
    ? 'list-disc text-zinc-200 text-lg xl:text-xl leading-relaxed'
    : 'list-disc text-foreground/90 text-sm leading-relaxed'

  const lines = content.split(/\r?\n/)
  const elements = []
  let currentList = []

  const flushList = () => {
    if (currentList.length > 0) {
      elements.push(
        <ul key={`list-${elements.length}`} className="flex flex-col gap-1.5 my-2 pl-5">
          {currentList.map((item, idx) => (
            <li key={idx} className={listItemClass}>
              {renderInline(item)}
            </li>
          ))}
        </ul>,
      )
      currentList = []
    }
  }

  lines.forEach((line, idx) => {
    const trimmed = line.trim()

    if (!trimmed) {
      flushList()
      return
    }

    if (/^[-*]\s+/.test(trimmed)) {
      currentList.push(trimmed.replace(/^[-*]\s+/, ''))
      return
    }

    flushList()

    if (/^#{1,3}\s+/.test(trimmed)) {
      const headerText = trimmed.replace(/^#{1,3}\s+/, '')
      elements.push(
        <h3 key={`header-${idx}`} className={headerClass}>
          {renderInline(headerText)}
        </h3>,
      )
      return
    }

    elements.push(
      <p key={`p-${idx}`} className={paragraphClass}>
        {renderInline(trimmed)}
      </p>,
    )
  })

  flushList()

  return <div className={`flex flex-col gap-1 ${className}`}>{elements}</div>
}
