import Link from 'next/link'
import type { Metadata } from 'next'
import { ARTICLES } from './data'

export const metadata: Metadata = {
  title: 'Guide su scadenze, bolli e documenti dei mezzi | FlottaZero',
  description:
    'Guide pratiche per gestire scadenze, bolli, revisioni e documenti dei veicoli aziendali senza dimenticanze.',
}

export default function GuidePage() {
  return (
    <main className="landing-dark min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="border-b border-[var(--header-border)]" style={{ background: 'var(--header-bg)' }}>
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <img src="/icon-192.png" alt="" width={36} height={36} className="rounded-xl" />
            <span className="font-bold tracking-tight">FlottaZero</span>
          </Link>
          <Link href="/signup" className="rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-sm font-semibold text-neutral-950">
            Prova gratis
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-6 py-14">
        <h1 className="text-3xl font-bold tracking-tight">Guide</h1>
        <p className="mt-3 text-[var(--muted)]">Procedure brevi sulle scadenze dei mezzi aziendali.</p><ul className="mt-8 space-y-4">
          {ARTICLES.map((a) => (
            <li key={a.slug} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <Link href={'/guide/' + a.slug} className="font-semibold text-cyan-300">{a.title}</Link>
              <p className="mt-1 text-sm text-[var(--muted)]">{a.description}</p>
            </li>
          ))}
        </ul>

        <Link href="/" className="mt-10 inline-block text-sm text-[var(--muted)]">Torna al sito</Link>
      </div>
    </main>
  )
}
