'use client'

import { useEffect } from 'react'

export default function MetaEvent({ name }: { name: string }) {
  useEffect(() => {
    const w = window as unknown as { fbq?: (...args: unknown[]) => void }
    if (typeof w.fbq === 'function') w.fbq('track', name)
  }, [name])

  return null
}
