'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export async function createCompany(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const name = String(formData.get('name') ?? '').trim()
  const vat = String(formData.get('vat') ?? '').trim()

  if (!name) redirect('/onboarding?error=' + encodeURIComponent('Inserisci il nome azienda'))

  const metaPlan = String(((user.user_metadata ?? {}) as { plan?: string }).plan ?? 'privato')
  const plan = ['privato', 'azienda', 'pro'].includes(metaPlan) ? metaPlan : 'privato'

  const trial = plan !== 'privato'

  const { error } = await supabase.from('companies').insert({
    name,
    vat: vat || null,
    created_by: user.id,
    plan,
    subscription_status: trial ? 'trialing' : null,
    trial_ends_at: trial ? new Date(Date.now() + 14 * 86400000).toISOString() : null,
  })

  if (error) redirect('/onboarding?error=' + encodeURIComponent(error.message))

  redirect('/dashboard')
}