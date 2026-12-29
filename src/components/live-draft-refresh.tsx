'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'

// In Draft Mode, re-render the page whenever content changes in Sanity.
export function LiveDraftRefresh() {
  const router = useRouter()
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => {
    const source = new EventSource('/api/live')
    source.onmessage = () => {
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => router.refresh(), 150)
    }
    return () => {
      source.close()
      if (timer.current) clearTimeout(timer.current)
    }
  }, [router])
  return null
}
