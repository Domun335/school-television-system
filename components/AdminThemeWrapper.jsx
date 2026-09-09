'use client'

import useSWR from 'swr'
import { fetcher } from '@/lib/helpers'

export default function AdminThemeWrapper({ children }) {
  const { data } = useSWR('/api/display', fetcher, {
    revalidateOnFocus: true,
  })

  return (
    <div data-theme={data?.colorTheme || 'amber'} className="contents">
      {children}
    </div>
  )
}
