'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function CookieBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const check = () => setVisible(!localStorage.getItem('cookie-consent'))
    check()
    window.addEventListener('consent-changed', check)
    return () => window.removeEventListener('consent-changed', check)
  }, [])

  function choose(value: 'yes' | 'no') {
    localStorage.setItem('cookie-consent', value)
    window.dispatchEvent(new Event('consent-changed'))
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed inset-x-3 bottom-3 z-50 rounded-xl border border-[var(--border)] bg-[var(--menu-bg)] p-4 shadow-2xl sm:left-auto sm:right-4 sm:max-w-sm">
      <p className="text-sm text-[var(--text)]">
        Usiamo cookie tecnici e, se accetti, cookie di misurazione per capire come migliorare il
        servizio. Dettagli nella{' '}
        <Link href="/cookie" className="text-cyan-500">
          pagina cookie
        </Link>
        .
      </p>
      <div className="mt-3 flex gap-2">
        <button
          onClick={() => choose('yes')}
          className="rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-sm font-semibold text-neutral-950"
        >
          Accetta
        </button>
        <button
          onClick={() => choose('no')}
          className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium"
        >
          Solo necessari
        </button>
      </div>
    </div>
  )
}