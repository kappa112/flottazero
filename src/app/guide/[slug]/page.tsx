import type { Metadata } from 'next'
import { getLocale } from '@/utils/i18n'
import { getArticle, SLUGS } from '../data'
import { GuideArticleView } from '../view'

const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.flottazero.it'

export function generateStaticParams() {
  return SLUGS.map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const locale = await getLocale()
  const article = getArticle(locale, slug)
  if (!article) return {}
  return {
    title: article.title + ' | FlottaZero',
    description: article.description,
    alternates: {
      canonical: base + '/guide/' + slug,
      languages: { it: base + '/guide/' + slug, en: base + '/en/guide/' + slug },
    },
  }
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const locale = await getLocale()
  return <GuideArticleView locale={locale} slug={slug} />
}