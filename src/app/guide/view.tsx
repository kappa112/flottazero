import Link from 'next/link'
import { notFound } from 'next/navigation'
import LangSwitch from '@/components/lang-switch'
import type { Locale } from '@/utils/i18n'
import { getArticle, listArticles, GUIDE_UI } from './data'

function uiOf(locale: Locale) {
  return locale === 'en' ? GUIDE_UI.en : GUIDE_UI.it
}

export function GuideList({ locale }: { locale: Locale }) {
  const ui = uiOf(locale)
  const prefix = locale === 'en' ? '/en' : ''
  const articles = listArticles(locale)

  return (
    <main className="landing-dark min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="border-b border-[var(--header-border)]" style={{ background: 'var(--header-bg)' }}>
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <Link href={locale === 'en' ? '/en' : '/'} className="flex items-center gap-2.5">
            <img src="/icon-192.png" alt="" width={36} height={36} className="rounded-xl" />
            <span className="font-bold tracking-tight">FlottaZero</span>
          </Link>
          <div className="flex items-center gap-4">
            <LangSwitch back={locale === 'en' ? '/guide' : '/en/guide'} />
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
              <Link href={prefix + '/guide/' + a.slug} className="font-semibold text-cyan-300">{a.title}</Link>
              <p className="mt-1 text-sm text-[var(--muted)]">{a.description}</p>
            </li>
          ))}
        </ul>

        <Link href={locale === 'en' ? '/en' : '/'} className="mt-10 inline-block text-sm text-[var(--muted)]">{ui.back}</Link>
      </div>
    </main>
  )
}

export function GuideArticleView({ locale, slug }: { locale: Locale; slug: string }) {
  const ui = uiOf(locale)
  const prefix = locale === 'en' ? '/en' : ''
  const article = getArticle(locale, slug)
  if (!article) notFound()

  const others = listArticles(locale).filter((a) => a.slug !== article.slug)

  return (
    <main className="landing-dark min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="border-b border-[var(--header-border)]" style={{ background: 'var(--header-bg)' }}>
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <Link href={locale === 'en' ? '/en' : '/'} className="flex items-center gap-2.5">
            <img src="/icon-192.png" alt="" width={36} height={36} className="rounded-xl" />
            <span className="font-bold tracking-tight">FlottaZero</span>
          </Link>
          <div className="flex items-center gap-4">
            <LangSwitch back={prefix ? '/guide/' + slug : '/en/guide/' + slug} />
            <Link href="/signup" className="rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-sm font-semibold text-neutral-950">
              {ui.cta}
            </Link>
          </div>
        </div>
      </header>

      <article className="mx-auto max-w-3xl px-6 py-14">
        <Link href={prefix + '/guide'} className="text-xs uppercase tracking-widest text-cyan-400">{ui.articleBack}</Link>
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
          <p className="text-lg font-bold">{ui.ctaTitle}</p>
          <p className="mt-2 text-sm text-[var(--muted)]">{ui.ctaText}</p>
          <Link href="/signup" className="mt-5 inline-block rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3 font-semibold text-neutral-950">
            {ui.ctaButton}
          </Link>
        </div>

        <h2 className="mt-12 text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">{ui.articleBack}</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={prefix + '/guide/' + o.slug} className="text-cyan-300 underline">{o.title}</Link>
            </li>
          ))}
        </ul>
      </article>
    </main>
  )
}