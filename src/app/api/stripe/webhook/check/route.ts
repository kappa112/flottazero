import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  const auth = req.headers.get('authorization') ?? ''
  if (!secret || auth !== 'Bearer ' + secret) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }
  const w = process.env.STRIPE_WEBHOOK_SECRET ?? ''
  return NextResponse.json({ len: w.length, head: w.slice(0, 8), tail: w.slice(-4) })
}