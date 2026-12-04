'use client'

import { useRef, type ReactNode } from 'react'

export default function AutoFilterForm({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  return (
    <form
      method="get"
      className={className}
      onChange={(e) => {
        const el = e.target as unknown as HTMLInputElement
        if (el.tagName === 'SELECT' || el.getAttribute('type') === 'date') {
          e.currentTarget.requestSubmit()
          return
        }
        if (el.tagName === 'INPUT') {
          if (timer.current) clearTimeout(timer.current)
          timer.current = setTimeout(() => el.form?.requestSubmit(), 400)
        }
      }}
    >
      {children}
    </form>
  )
}