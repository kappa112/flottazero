import Link from 'next/link'
import type { Metadata } from 'next'
import { getLocale, pick } from '@/utils/i18n'
import LangSwitch from '@/components/lang-switch'
import { listArticles, GUIDE_UI } from './data'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const ui = pick(locale, GUIDE_UI.it, GUIDE_UI.en)
  return { title: ui.metaTitle, description: ui.metaDesc }
}

export default async function GuidePage() {
  const locale = await getLocale()
  const ui = pick(locale, GUIDE_UI.it, GUIDE_UI.en)
  const articles = listArticles(locale)

  return (
    <main className="landing-dark min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="border-b border-[var(--header-border)]" style={{ background: 'var(--header-bg)' }}>
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <img src="/icon-192.png" alt="" width={36} height={36} className="rounded-xl" />
            <span className="font-bold tracking-tight">FlottaZero</span>
          </Link>
          <div className="flex items-center gap-4">
            <LangSwitch back="/guide" />
            <Link href="/signup" className="rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-sm font-semibold text-neutral-950">
              {ui.cta}
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-6 py-14">
        <h1 className="text-3xl font-bold tracking-tight">{ui.h1}</h1>
        <p className="mt-3 text-[var(--muted)]">{ui.sub}</p>

        <ul className="mt-8 space-y-4">
          {articles.map((a) => (
            <li key={a.slug} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <Link href={'/guide/' + a.slug} className="font-semibold text-cyan-300">{a.title}</Link>
              <p className="mt-1 text-sm text-[var(--muted)]">{a.description}</p>
            </li>
          ))}
        </ul>

        <Link href="/" className="mt-10 inline-block text-sm text-[var(--muted)]">{ui.back}</Link>
      </div>
    </main>
  )
}