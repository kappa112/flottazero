import type { MetadataRoute } from 'next'

const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://flottazero.vercel.app'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: base, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    { url: base + '/login', lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: base + '/signup', lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: base + '/privacy', lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
    { url: base + '/termini', lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
  ]
}