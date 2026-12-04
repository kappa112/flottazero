import * as webpush from 'web-push'
import type { SupabaseClient } from '@supabase/supabase-js'

let ready = false

function setup() {
  if (ready) return true
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
  const priv = process.env.VAPID_PRIVATE_KEY
  const subject = process.env.VAPID_SUBJECT
  if (!pub || !priv || !subject) return false
  webpush.setVapidDetails(subject, pub, priv)
  ready = true
  return true
}

export async function sendPush(
  admin: SupabaseClient,
  userIds: string[],
  payload: { title: string; body: string; url: string },
  errors?: string[]
) {
  if (!setup() || userIds.length === 0) return 0

  const { data, error } = await admin
    .from('push_subscriptions')
    .select('endpoint, p256dh, auth')
    .in('user_id', userIds)

  if (errors) {
    errors.push('utenti: ' + userIds.length)
    errors.push('righe: ' + (data?.length ?? 0))
    if (error) errors.push('query: ' + error.message)
  }

  let sent = 0

  for (const s of data ?? []) {
    try {
      await webpush.sendNotification(
        { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
        JSON.stringify(payload)
      )
      sent++
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode
      const msg = (e as { body?: string; message?: string }).body ?? (e as { message?: string }).message ?? 'errore'
      if (errors) errors.push(String(code ?? '') + ': ' + msg.slice(0, 200))
      if (code === 404 || code === 410) {
        await admin.from('push_subscriptions').delete().eq('endpoint', s.endpoint)
      }
    }
  }

  return sent
}