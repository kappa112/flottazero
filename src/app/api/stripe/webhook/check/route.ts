import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  const auth = req.headers.get('authorization') ?? ''
  if (!secret || auth !== 'Bearer ' + secret) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }
  const w = process.env.STRIPE_WEBHOOK_SECRET ?? ''
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''

  const db = createClient(url, key)
  const { count } = await db.from('companies').select('id', { count: 'exact', head: true })
  const { data: one } = await db
    .from('companies')
    .select('id,plan')
    .eq('id', 'b6919bac-f939-46c8-aaff-335812088204')
    .maybeSingle()

  return NextResponse.json({
    len: w.length,
    tail: w.slice(-4),
    supabase: url.replace('https://', '').split('.')[0],
    keyLen: key.length,
    companies: count,
    target: one,
  })
}