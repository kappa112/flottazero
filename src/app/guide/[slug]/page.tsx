import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ARTICLES } from '../data'

const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://flottazero.vercel.app'

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const article = ARTICLES.find((a) => a.slug === slug)
  if (!article) return {}
  return {
    title: article.title + ' | FlottaZero',
    description: article.description,
    alternates: { canonical: base + '/guide/' + article.slug },
  }
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const article = ARTICLES.find((a) => a.slug === slug)
  if (!article) notFound()

  const others = ARTICLES.filter((a) => a.slug !== article.slug)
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

      <article className="mx-auto max-w-3xl px-6 py-14">
        <Link href="/guide" className="text-xs uppercase tracking-widest text-cyan-400">Guide</Link>
        <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{article.title}</h1>
        <p className="mt-5 text-lg text-[var(--muted)]">{article.intro}</p>

        <div className="mt-10 space-y-8">
          {article.sections.map((s) => (
            <section key={s.h}>
              <h2 className="text-xl font-semibold">{s.h}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{s.p}</p>
            </section>
          ))}
        </div>
        <div className="mt-12 rounded-2xl border border-cyan-400/20 bg-cyan-400/5 p-8 text-center">
          <p className="text-lg font-bold">Tieni queste scadenze sotto controllo</p>
          <p className="mt-2 text-sm text-[var(--muted)]">FlottaZero avvisa te e chi guida a 30, 15 e 7 giorni.</p>
          <Link href="/signup" className="mt-5 inline-block rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3 font-semibold text-neutral
-950">
            Prova gratis
          </Link>
        </div>

        <h2 className="mt-12 text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">Altre guide</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={'/guide/' + o.slug} className="text-cyan-300 underline">{o.title}</Link>
            </li>
          ))}
        </ul>
      </article>
    </main>
  )
}
