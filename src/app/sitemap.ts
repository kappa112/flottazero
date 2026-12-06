import type { MetadataRoute } from 'next'

const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.flottazero.it'

const cities = ['milano','roma','torino','napoli','bologna','firenze','genova','bari','palermo','verona','padova','bergamo','brescia','modena','parma','trieste','catania','cagliari']
const guides = ['revisione-auto-scadenza', 'bollo-auto-aziendale', 'documenti-obbligatori-mezzo-aziendale']

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  const pages: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: base + '/signup', lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: base + '/guide', lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: base + '/login', lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: base + '/en', lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: base + '/en/guide', lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: base + '/privacy', lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: base + '/termini', lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ]
  const cityPages: MetadataRoute.Sitemap = cities.map((c) => ({
    url: base + '/gestione-flotte/' + c,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))
  const guidePages: MetadataRoute.Sitemap = guides.map((g) => ({
    url: base + '/guide/' + g,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))
  return [...pages, ...cityPages, ...guidePages]
}

