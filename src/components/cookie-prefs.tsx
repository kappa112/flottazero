'use client'

export default function CookiePrefs() {
  function reopen() {
    localStorage.removeItem('cookie-consent')
    window.dispatchEvent(new Event('consent-changed'))
  }

  return (
    <button onClick={reopen} className="hover:text-[var(--text)]">
      Cookie
    </button>
  )
}