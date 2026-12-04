'use client'

import { useRouter } from 'next/navigation'

type Props = { prev: string | null; next: string | null; page: number; lastPage: number }

export default function Pager({ prev, next, page, lastPage }: Props) {
  const router = useRouter()
  if (lastPage <= 1) return null

  const cls =
    'rounded-lg border border-[var(--border)] px-3 py-1.5 text-[var(--muted)] hover:bg-[var(--bg)]'

  return (
    <nav className="mt-3 flex items-center justify-between text-xs">
      {prev ? (
        <button type="button" onClick={() => router.push(prev, { scroll: false })} className={cls}>
          Precedente
        </button>
      ) : (
        <span />
      )}
      <span className="text-[var(--muted)]">
        Pagina {page} di {lastPage}
      </span>
      {next ? (
        <button type="button" onClick={() => router.push(next, { scroll: false })} className={cls}>
          Successiva
        </button>
      ) : (
        <span />
      )}
    </nav>
  )
}