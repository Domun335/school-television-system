import React from 'react'

function renderInline(text) {
  if (!text) return null

  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|==[^=]+==|\[[^\]]+\]\([^)]+\))/g
  const parts = text.split(regex)

  return parts.map((part, index) => {
    if (!part) return null

    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={index} className="font-bold text-gray-100">
          {part.slice(2, -2)}
        </strong>
      )
    }

    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={index} className="italic text-gray-200">
          {part.slice(1, -1)}
        </em>
      )
    }

    if (part.startsWith('==') && part.endsWith('==')) {
      return (
        <mark
          key={index}
          className="bg-brand/25 text-brand border border-brand/40 px-1.5 py-0.5 rounded-sm font-semibold inline-block my-0.5"
        >
          {part.slice(2, -2)}
        </mark>
      )
    }

    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (linkMatch) {
      return (
        <a
          key={index}
          href={linkMatch[2]}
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

export default function FormattedContent({ content, className = '' }) {
  if (!content) return null

  const lines = content.split(/\r?\n/)
  const elements = []
  let currentList = []

  const flushList = () => {
    if (currentList.length > 0) {
      elements.push(
        <ul key={`list-${elements.length}`} className="space-y-1 my-2 pl-4">
          {currentList.map((item, idx) => (
            <li key={idx} className="list-disc text-gray-200 text-sm md:text-base">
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

    // Bullet list item: - text or * text
    if (/^[-*]\s+/.test(trimmed)) {
      currentList.push(trimmed.replace(/^[-*]\s+/, ''))
      return
    }

    flushList()

    if (/^#{1,3}\s+/.test(trimmed)) {
      const headerText = trimmed.replace(/^#{1,3}\s+/, '')
      elements.push(
        <h3
          key={`header-${idx}`}
          className="text-lg md:text-xl font-bold text-brand my-2 tracking-tight"
        >
          {renderInline(headerText)}
        </h3>,
      )
      return
    }

    elements.push(
      <p key={`p-${idx}`} className="text-gray-200 text-sm md:text-base leading-relaxed my-1">
        {renderInline(trimmed)}
      </p>,
    )
  })

  flushList()

  return <div className={`space-y-1 ${className}`}>{elements}</div>
}
