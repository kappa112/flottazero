import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import RegisterServiceWorker from '@/components/register-sw'
import ThemeToggle from '@/components/theme-toggle'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'FlottaZero',
  description: 'Gestione scadenze, documenti e spese del parco mezzi.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://flottazero.vercel.app'),
  openGraph: {
    type: 'website',
    locale: 'it_IT',
    siteName: 'FlottaZero',
    title: 'FlottaZero',
    description: 'Scadenze, documenti e spese del parco mezzi in una dashboard sola.',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'FlottaZero' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FlottaZero',
    description: 'Scadenze, documenti e spese del parco mezzi in una dashboard sola.',
    images: ['/og.png'],
  },
  manifest: '/manifest.webmanifest',
  icons: { icon: [{ url: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { url: '/icon-512.png', sizes: '512x512', type: 'image/png' }], apple: '/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'FlottaZero', statusBarStyle: 'default' },
}

export const viewport: Viewport = {
  themeColor: '#08090b',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('theme')==='light')document.documentElement.classList.add('light')}catch(e){}",
          }}
        />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
        <RegisterServiceWorker />
      </body>
    </html>
  )
}
