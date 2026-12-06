import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getArticle, SLUGS } from '@/app/guide/data'
import { GuideArticleView } from '@/app/guide/view'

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
  const article = getArticle('en', slug)
  if (!article) return {}
  return {
    title: article.title + ' | FlottaZero',
    description: article.description,
    alternates: {
      canonical: base + '/en/guide/' + slug,
      languages: { it: base + '/guide/' + slug, en: base + '/en/guide/' + slug },
    },
  }
}

export default async function EnArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const article = getArticle('en', slug)
  if (!article) notFound()
  return <GuideArticleView locale="en" slug={slug} />
}