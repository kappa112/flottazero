'use client'

import { useEffect, useState } from 'react'

export default function ThemeToggle() {
  const [light, setLight] = useState(false)

  useEffect(() => {
    setLight(document.documentElement.classList.contains('light'))
  }, [])

  function toggle() {
    const next = !light
    setLight(next)
    document.documentElement.classList.toggle('light', next)
    try {
      localStorage.setItem('theme', next ? 'light' : 'dark')
    } catch {}
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={light ? 'Passa al tema scuro' : 'Passa al tema chiaro'}
      className="rounded-lg border border-app px-2.5 py-1.5 text-sm muted hover-surface"
    >
      {light ? 'Scuro' : 'Chiaro'}
    </button>
  )
}