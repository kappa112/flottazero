import type { Metadata } from 'next'
import { getLocale } from '@/utils/i18n'
import { GUIDE_UI } from './data'
import { GuideList } from './view'

const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.flottazero.it'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const ui = locale === 'en' ? GUIDE_UI.en : GUIDE_UI.it
  return {
    title: ui.metaTitle,
    description: ui.metaDesc,
    alternates: {
      canonical: base + '/guide',
      languages: { it: base + '/guide', en: base + '/en/guide' },
    },
  }
}

export default async function GuidePage() {
  const locale = await getLocale()
  return <GuideList locale={locale} />
}