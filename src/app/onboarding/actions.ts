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

  const { error } = await supabase.from('companies').insert({
    name,
    vat: vat || null,
    created_by: user.id,
  })

  if (error) redirect('/onboarding?error=' + encodeURIComponent(error.message))

  redirect('/dashboard')
}
