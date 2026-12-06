'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

type Props = {
  prev: string | null
  next: string | null
  page: number
  lastPage: number
  prevLabel?: string
  nextLabel?: string
  pageFormat?: string
}

export default function Pager({ prev, next, page, lastPage, prevLabel, nextLabel, pageFormat }: Props) {
  const router = useRouter()

  useEffect(() => {
    const saved = sessionStorage.getItem('pager-scroll')
    if (saved === null) return
    const y = Number(saved)
    sessionStorage.removeItem('pager-scroll')
    requestAnimationFrame(() => window.scrollTo({ top: y }))
  }, [page])

  function go(url: string) {
    sessionStorage.setItem('pager-scroll', String(window.scrollY))
    router.push(url, { scroll: false })
  }

  if (lastPage <= 1) return null

  const cls =
    'rounded-lg border border-[var(--border)] px-3 py-1.5 text-[var(--muted)] hover:bg-[var(--bg)]'

  return (
    <nav className="mt-3 flex items-center justify-between text-xs">
      {prev ? (
        <button type="button" onClick={() => go(prev)} className={cls}>
          {prevLabel ?? 'Precedente'}
        </button>
      ) : (
        <span />
      )}
      <span className="text-[var(--muted)]">
        {(pageFormat ?? 'Pagina {p} di {l}').replace('{p}', String(page)).replace('{l}', String(lastPage))}
      </span>
      {next ? (
        <button type="button" onClick={() => go(next)} className={cls}>
          {nextLabel ?? 'Successiva'}
        </button>
      ) : (
        <span />
      )}
    </nav>
  )
}