'use client'

import type { ReactNode } from 'react'

export default function AutoFilterForm({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <form
      method="get"
      className={className}
      onChange={(e) => {
        const el = e.target as HTMLElement
        if (el.tagName === 'SELECT' || el.getAttribute('type') === 'date') {
          e.currentTarget.requestSubmit()
        }
      }}
    >
      {children}
    </form>
  )
}