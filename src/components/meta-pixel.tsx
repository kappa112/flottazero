'use client'

import Script from 'next/script'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

const ID = process.env.NEXT_PUBLIC_META_PIXEL_ID

export default function MetaPixel() {
  const [consent, setConsent] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const check = () => setConsent(localStorage.getItem('cookie-consent') === 'yes')
    check()
    window.addEventListener('consent-changed', check)
    return () => window.removeEventListener('consent-changed', check)
  }, [])

  useEffect(() => {
    if (!consent) return
    const w = window as unknown as { fbq?: (...args: unknown[]) => void }
    if (typeof w.fbq === 'function') w.fbq('track', 'PageView')
  }, [consent, pathname])

  if (!consent || !ID) return null

  return (
    <Script id="meta-pixel" strategy="afterInteractive">
      {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${ID}');fbq('track','PageView');`}
    </Script>
  )
}
