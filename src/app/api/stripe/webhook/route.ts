import { NextResponse } from 'next/server'
import type Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'
import { getStripe } from '@/utils/stripe'

function admin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''
  )
}

export async function POST(request: Request) {
  const signature = request.headers.get('stripe-signature')
  const body = await request.text()

  let event: Stripe.Event

  try {
    event = getStripe().webhooks.constructEvent(body, signature ?? '', process.env.STRIPE_WEBHOOK_SECRET ?? '')
  } catch {
    return NextResponse.json({ error: 'firma non valida' }, { status: 400 })
  }

  const db = admin()

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    const companyId = session.metadata?.company_id
    const plan = session.metadata?.plan

    if (companyId && plan) {
      await db
        .from('companies')
        .update({
          plan,
          subscription_status: 'active',
          stripe_subscription_id: session.subscription ? String(session.subscription) : null,
        })
        .eq('id', companyId)
    }
  }

  if (
    event.type === 'customer.subscription.updated' ||
    event.type === 'customer.subscription.deleted'
  ) {
    const sub = event.data.object as Stripe.Subscription
    const companyId = sub.metadata?.company_id
    const raw = sub as unknown as {
      current_period_end?: number
      items?: { data?: { current_period_end?: number }[] }
    }
    const periodEnd = raw.current_period_end ?? raw.items?.data?.[0]?.current_period_end

    if (companyId) {
      const { data: company } = await db
        .from('companies')
        .select('stripe_subscription_id')
        .eq('id', companyId)
        .maybeSingle()

      const isCurrent =
        !company?.stripe_subscription_id || company.stripe_subscription_id === sub.id

      if (isCurrent) {
        const update: Record<string, unknown> = {
          subscription_status: sub.status,
          cancel_at_period_end: sub.cancel_at_period_end,
        }
        if (periodEnd) update.current_period_end = new Date(periodEnd * 1000).toISOString()
        if (['canceled', 'unpaid', 'incomplete_expired'].includes(sub.status)) update.plan = 'privato'

        await db.from('companies').update(update).eq('id', companyId)
      }
    }
  }

  return NextResponse.json({ received: true })
}