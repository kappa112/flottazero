import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { sendPush } from '@/utils/push'

export const dynamic = 'force-dynamic'

async function handle(req: Request) {
  const secret = process.env.CRON_SECRET
  const auth = req.headers.get('authorization') ?? ''
  if (!secret || auth !== 'Bearer ' + secret) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const body = (await req.json().catch(() => ({}))) as {
    userId?: string
    title?: string
    body?: string
    url?: string
  }

  let userIds: string[] = body.userId ? [body.userId] : []
  if (userIds.length === 0) {
    const { data } = await admin.from('push_subscriptions').select('user_id').limit(1)
    userIds = (data ?? []).map((r) => r.user_id as string)
  }

  if (userIds.length === 0) {
    return NextResponse.json({ sent: 0, errors: ['nessuna iscrizione'] })
  }

  const errors: string[] = []
  const sent = await sendPush(
    admin,
    userIds,
    {
      title: body.title ?? 'Prova notifica',
      body: body.body ?? 'Se leggi questo messaggio, le notifiche funzionano.',
      url: body.url ?? '/dashboard',
    },
    errors
  )

  return NextResponse.json({ sent, users: userIds.length, errors })
}

export async function GET(req: Request) {
  return handle(req)
}

export async function POST(req: Request) {
  return handle(req)
}