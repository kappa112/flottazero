'use client'

import { useEffect, useState } from 'react'

type Props = {
  save: (fd: FormData) => Promise<void>
  remove: (fd: FormData) => Promise<void>
  en?: boolean
}

const KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY

function toBytes(base64: string) {
  const pad = '='.repeat((4 - (base64.length % 4)) % 4)
  const raw = atob((base64 + pad).replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(Array.from(raw).map((c) => c.charCodeAt(0)))
}

export default function PushToggle({ save, remove, en }: Props) {
  const [state, setState] = useState<'unknown' | 'on' | 'off' | 'denied' | 'unsupported'>('unknown')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      setState('unsupported')
      return
    }
    navigator.serviceWorker.ready.then(async (reg) => {
      const sub = await reg.pushManager.getSubscription()
      if (sub) setState('on')
      else setState(Notification.permission === 'denied' ? 'denied' : 'off')
    })
  }, [])

  async function enable() {
    if (!KEY) return
    setBusy(true)
    try {
      const perm = await Notification.requestPermission()
      if (perm !== 'granted') {
        setState(perm === 'denied' ? 'denied' : 'off')
        return
      }
      const reg = await navigator.serviceWorker.ready
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: toBytes(KEY) as unknown as BufferSource,
      })
      const fd = new FormData()
      fd.set('subscription', JSON.stringify(sub))
      await save(fd)
      setState('on')
    } finally {
      setBusy(false)
    }
  }

  async function disable() {
    setBusy(true)
    try {
      const reg = await navigator.serviceWorker.ready
      const sub = await reg.pushManager.getSubscription()
      if (sub) {
        const fd = new FormData()
        fd.set('endpoint', sub.endpoint)
        await sub.unsubscribe()
        await remove(fd)
      }
      setState('off')
    } finally {
      setBusy(false)
    }
  }

  if (state === 'unknown') return null

  if (state === 'unsupported') {
    return <p className="mt-2 text-sm text-[var(--muted)]">{en ? 'This browser does not support push notifications.' : 'Questo browser non supporta le notifiche push.'}</p>
  }

  if (state === 'denied') {
    return (
      <p className="mt-2 text-sm text-[var(--muted)]">
        {en ? 'Notifications blocked by the browser: re-enable them in the site settings.' : 'Notifiche bloccate dal browser: riattivale dalle impostazioni del sito.'}
      </p>
    )
  }

  return (
    <button
      type="button"
      onClick={state === 'on' ? disable : enable}
      disabled={busy}
      className="mt-3 rounded-lg border border-[var(--border)] px-5 py-2.5 text-sm font-medium hover:bg-[var(--bg)] disabled:opacity-60"
    >
      {busy ? (en ? 'Please wait...' : 'Attendere...') : state === 'on' ? (en ? 'Disable push notifications' : 'Disattiva notifiche push') : en ? 'Enable push notifications' : 'Attiva notifiche push'}
    </button>
  )
}