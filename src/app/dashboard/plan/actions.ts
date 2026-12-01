'use server'

import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { requireCompany } from '@/utils/context'
import { getStripe } from '@/utils/stripe'

const PRICES: Record<string, { amount: number; name: string }> = {
  privato: { amount: 900, name: 'FlottaZero Privato' },
  azienda: { amount: 2900, name: 'FlottaZero Azienda' },
  pro: { amount: 5900, name: 'FlottaZero Pro' },
}

async function siteOrigin() {
  const h = await headers()
  return process.env.NEXT_PUBLIC_SITE_URL ?? 'http://' + (h.get('host') ?? 'localhost:3000')
}

export async function createCheckout(formData: FormData) {
  const { supabase, user, membership } = await requireCompany()
  const plan = String(formData.get('plan') ?? '')
  const price = PRICES[plan]

  if (!price) redirect('/dashboard/plan?error=' + encodeURIComponent('Piano non valido'))

  const origin = await siteOrigin()

  const { data: company } = await supabase
    .from('companies')
    .select('id, name, stripe_customer_id')
    .eq('id', membership.company_id)
    .single()

  let customerId = company?.stripe_customer_id ?? null

  if (customerId) {
    try {
      await getStripe().customers.retrieve(customerId)
    } catch {
      customerId = null
    }
  }

  if (!customerId) {
    const customer = await getStripe().customers.create({
      email: user.email ?? undefined,
      name: company?.name ?? undefined,
      metadata: { company_id: membership.company_id },
    })
    customerId = customer.id
    await supabase
      .from('companies')
      .update({ stripe_customer_id: customerId })
      .eq('id', membership.company_id)
  }

  const session = await getStripe().checkout.sessions.create({
    mode: 'subscription',
    customer: customerId,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: 'eur',
          unit_amount: price.amount,
          recurring: { interval: 'month' },
          product_data: { name: price.name },
        },
      },
    ],
    metadata: { company_id: membership.company_id, plan },
    subscription_data: { metadata: { company_id: membership.company_id, plan } },
    success_url: origin + '/dashboard/plan?ok=1',
    cancel_url: origin + '/dashboard/plan',
  })

  if (!session.url) redirect('/dashboard/plan?error=' + encodeURIComponent('Checkout non disponibile'))

  redirect(session.url)
}

export async function openPortal() {
  const { supabase, membership } = await requireCompany()
  const origin = await siteOrigin()

  const { data: company } = await supabase
    .from('companies')
    .select('stripe_customer_id')
    .eq('id', membership.company_id)
    .single()

  if (!company?.stripe_customer_id) {
    redirect('/dashboard/plan?error=' + encodeURIComponent('Nessun abbonamento attivo'))
  }

  const portal = await getStripe().billingPortal.sessions.create({
    customer: company.stripe_customer_id,
    return_url: origin + '/dashboard/plan',
  })

  revalidatePath('/dashboard/plan')
  redirect(portal.url)
}

export async function setPlan(formData: FormData) {
  const { supabase, user, membership } = await requireCompany()
  const plan = String(formData.get('plan') ?? '')
  if (!['privato', 'azienda', 'pro'].includes(plan)) return

  await supabase
    .from('companies')
    .update({ plan })
    .eq('id', membership.company_id)
    .eq('created_by', user.id)

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/plan')
}