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

  const { data: created, error } = await supabase.from('companies').insert({
    name,
    vat: vat || null,
    created_by: user.id,
    plan,
    subscription_status: trial ? 'trialing' : null,
    trial_ends_at: trial ? new Date(Date.now() + 14 * 86400000).toISOString() : null,
  }).select('id').single()

  if (error || !created) redirect('/onboarding?error=' + encodeURIComponent(error?.message ?? 'Azienda non creata'))

  await supabase.from('profiles').update({ active_company_id: created.id }).eq('id', user.id)

  redirect('/dashboard')
}