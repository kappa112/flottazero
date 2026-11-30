import type { MetadataRoute } from 'next'

const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://flottazero.vercel.app'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: base, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    { url: base + '/login', lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: base + '/signup', lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
  ]
}