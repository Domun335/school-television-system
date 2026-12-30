import { createReadStream } from 'fs'
import { stat } from 'fs/promises'
import { join, normalize, extname, sep } from 'path'
import { Readable } from 'stream'

const MIME_TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ogg': 'video/ogg',
}

function buildSecurityHeaders(ext) {
  const headers = {
    'X-Content-Type-Options': 'nosniff',
  }
  if (ext === '.svg') {
    headers['Content-Security-Policy'] = "default-src 'none'; style-src 'unsafe-inline'; sandbox"
  }
  return headers
}

async function resolveFilePath(params) {
  const resolvedParams = await params
  const rawSegments = resolvedParams?.path || []

  let decodedSegments
  try {
    decodedSegments = rawSegments.map((segment) => decodeURIComponent(segment))
  } catch {
    return null
  }

  const uploadsBase = join(process.cwd(), 'public', 'uploads')
  const resolvedPath = normalize(join(uploadsBase, ...decodedSegments))

  if (resolvedPath !== uploadsBase && !resolvedPath.startsWith(uploadsBase + sep)) {
    return null
  }

  return resolvedPath
}

export async function GET(request, { params }) {
  try {
    const filePath = await resolveFilePath(params)
    if (!filePath) {
      return new Response('Dostęp zabroniony', { status: 403 })
    }

    let fileStat
    try {
      fileStat = await stat(filePath)
      if (!fileStat.isFile()) {
        return new Response('Nie znaleziono pliku', { status: 404 })
      }
    } catch {
      return new Response('Nie znaleziono pliku', { status: 404 })
    }

    const ext = extname(filePath).toLowerCase()
    const contentType = MIME_TYPES[ext] || 'application/octet-stream'
    const securityHeaders = buildSecurityHeaders(ext)
    const fileSize = fileStat.size
    const rangeHeader = request.headers.get('range')

    if (rangeHeader) {
      const parts = rangeHeader.replace(/bytes=/, '').split('-')
      const start = parseInt(parts[0], 10)
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1

      if (
        isNaN(start) ||
        start >= fileSize ||
        (parts[1] && (isNaN(end) || end >= fileSize || start > end))
      ) {
        return new Response('Nieprawidłowy zakres', {
          status: 416,
          headers: {
            'Content-Range': `bytes */${fileSize}`,
            ...securityHeaders,
          },
        })
      }

      const chunkSize = end - start + 1
      const nodeStream = createReadStream(filePath, { start, end })
      const webStream = Readable.toWeb(nodeStream)

      return new Response(webStream, {
        status: 206,
        headers: {
          'Content-Range': `bytes ${start}-${end}/${fileSize}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': String(chunkSize),
          'Content-Type': contentType,
          ...securityHeaders,
        },
      })
    }

    const nodeStream = createReadStream(filePath)
    const webStream = Readable.toWeb(nodeStream)

    return new Response(webStream, {
      status: 200,
      headers: {
        'Content-Length': String(fileSize),
        'Content-Type': contentType,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=3600',
        ...securityHeaders,
      },
    })
  } catch (error) {
    console.error('Błąd serwowania pliku uploads:', error)
    return new Response('Błąd serwera', { status: 500 })
  }
}

export async function HEAD(request, { params }) {
  try {
    const filePath = await resolveFilePath(params)
    if (!filePath) {
      return new Response(null, { status: 403 })
    }

    let fileStat
    try {
      fileStat = await stat(filePath)
      if (!fileStat.isFile()) {
        return new Response(null, { status: 404 })
      }
    } catch {
      return new Response(null, { status: 404 })
    }

    const ext = extname(filePath).toLowerCase()
    const contentType = MIME_TYPES[ext] || 'application/octet-stream'

    return new Response(null, {
      status: 200,
      headers: {
        'Content-Length': String(fileStat.size),
        'Content-Type': contentType,
        'Accept-Ranges': 'bytes',
        ...buildSecurityHeaders(ext),
      },
    })
  } catch {
    return new Response(null, { status: 500 })
  }
}
