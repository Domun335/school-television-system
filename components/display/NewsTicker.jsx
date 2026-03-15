'use client'

import { fetcher } from '@/lib/helpers'
import useSWR from 'swr'

export default function NewsTicker() {
  const { data } = useSWR('/api/news', fetcher)

  return (
    <div className="bg-linear-to-r from-gray-900 via-gray-800 to-gray-900 border-y border-gray-700 py-2 overflow-hidden text-lg">
      <div className="flex animate-scroll-infinite">
        {data?.map((item, idx) => (
          <div
            key={`first-${item.id}-${idx}`}
            className="inline-flex items-center gap-2 text-gray-300 whitespace-nowrap px-4"
          >
            <span className="font-semibold">
              {item.title} - {item.content}
            </span>
            <span className="text-gray-600">•</span>
          </div>
        ))}

        {data?.map((item, idx) => (
          <div
            key={`second-${item.id}-${idx}`}
            className="inline-flex items-center gap-2 text-gray-300 whitespace-nowrap px-4"
          >
            <span className="font-semibold">
              {item.title} - {item.content}
            </span>
            <span className="text-gray-600">•</span>
          </div>
        ))}

        {data?.map((item, idx) => (
          <div
            key={`third-${item.id}-${idx}`}
            className="inline-flex items-center gap-2 text-gray-300 whitespace-nowrap px-4"
          >
            <span className="font-semibold">{item.title}</span>
            <span className="text-gray-600">•</span>
          </div>
        ))}
      </div>
    </div>
  )
}
