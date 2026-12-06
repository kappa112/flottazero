import type { Metadata } from 'next'
import { GUIDE_UI } from '@/app/guide/data'
import { GuideList } from '@/app/guide/view'

const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.flottazero.it'

export const metadata: Metadata = {
  title: GUIDE_UI.en.metaTitle,
  description: GUIDE_UI.en.metaDesc,
  alternates: {
    canonical: base + '/en/guide',
    languages: { it: base + '/guide', en: base + '/en/guide' },
  },
}

export default function EnGuidePage() {
  return <GuideList locale="en" />
}