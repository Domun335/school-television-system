/**
 * Helper to transform standard media/social URLs and embed codes
 * into responsive, embed-friendly iframe URLs.
 */

export function detectEmbedPlatform(input) {
  if (!input || typeof input !== 'string') return 'web'
  const text = input.toLowerCase()
  if (text.includes('instagram.com') || text.includes('instagr.am')) return 'instagram'
  if (text.includes('youtube.com') || text.includes('youtu.be')) return 'youtube'
  if (text.includes('spotify.com')) return 'spotify'
  if (text.includes('tiktok.com')) return 'tiktok'
  return 'web'
}

export function transformEmbedUrl(input) {
  if (!input || typeof input !== 'string') return ''

  let text = input.trim()

  const iframeSrcMatch = text.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i)
  if (iframeSrcMatch) {
    text = iframeSrcMatch[1].trim()
  }

  const igPermalinkMatch = text.match(/data-instgrm-permalink=["']([^"']+)["']/i)
  if (igPermalinkMatch) {
    text = igPermalinkMatch[1].trim()
  }

  if (text.includes('<')) {
    const anyUrlMatch = text.match(/https?:\/\/[^\s"'>]+/i)
    if (anyUrlMatch) {
      text = anyUrlMatch[0].trim()
    }
  }

  text = text
    .replace(/&amp;/g, '&')
    .replace(/^["']|["']$/g, '')
    .trim()

  if (!/^https?:\/\//i.test(text) && /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text)) {
    text = `https://${text}`
  }

  try {
    const url = new URL(text)
    const host = url.hostname.toLowerCase().replace(/^www\./, '')
    const pathname = url.pathname

    if (host === 'instagram.com' || host === 'instagr.am') {
      const igMatch = pathname.match(/\/(p|reel|tv)\/([a-zA-Z0-9_-]+)/)
      if (igMatch) {
        const type = igMatch[1]
        const id = igMatch[2]
        return `https://www.instagram.com/${type}/${id}/embed/captioned/`
      }
    }

    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (pathname === '/watch') {
        const v = url.searchParams.get('v')
        if (v) return `https://www.youtube-nocookie.com/embed/${v}`
      }
      const shortsMatch = pathname.match(/\/shorts\/([a-zA-Z0-9_-]+)/)
      if (shortsMatch) {
        return `https://www.youtube-nocookie.com/embed/${shortsMatch[1]}`
      }
      const embedMatch = pathname.match(/\/embed\/([a-zA-Z0-9_-]+)/)
      if (embedMatch) {
        return `https://www.youtube-nocookie.com/embed/${embedMatch[1]}`
      }
    }
    if (host === 'youtu.be') {
      const id = pathname.replace(/^\//, '').split('/')[0]
      if (id) return `https://www.youtube-nocookie.com/embed/${id}`
    }

    if (host === 'open.spotify.com') {
      if (!pathname.startsWith('/embed/')) {
        return `https://open.spotify.com/embed${pathname}`
      }
    }

    if (host === 'tiktok.com') {
      const ttMatch = pathname.match(/\/video\/(\d+)/)
      if (ttMatch) {
        return `https://www.tiktok.com/embed/v2/${ttMatch[1]}`
      }
    }

    return url.toString()
  } catch {
    return text
  }
}

const ALLOWED_CSS_PROPERTIES = new Set([
  'width',
  'height',
  'max-width',
  'max-height',
  'min-width',
  'min-height',
  'margin',
  'margin-top',
  'margin-bottom',
  'margin-left',
  'margin-right',
  'padding',
  'padding-top',
  'padding-bottom',
  'padding-left',
  'padding-right',
  'border',
  'border-radius',
  'background',
  'background-color',
  'opacity',
  'overflow',
  'box-shadow',
])

export function sanitizeCssProperties(styleString) {
  if (!styleString || typeof styleString !== 'string') return {}
  const result = {}

  const declarations = styleString.split(';')
  for (const decl of declarations) {
    const trimmed = decl.trim()
    if (!trimmed) continue
    const colonIndex = trimmed.indexOf(':')
    if (colonIndex === -1) continue

    const prop = trimmed.slice(0, colonIndex).trim().toLowerCase()
    const val = trimmed.slice(colonIndex + 1).trim()

    if (!ALLOWED_CSS_PROPERTIES.has(prop)) continue

    if (/[<>]|javascript:|expression\(|url\(|behavior:|@import/i.test(val)) {
      continue
    }

    const camelProp = prop.replace(/-([a-z])/g, (_, char) => char.toUpperCase())
    result[camelProp] = val
  }

  return result
}
