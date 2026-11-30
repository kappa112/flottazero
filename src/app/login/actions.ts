'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export async function signIn(formData: FormData) {
  const supabase = await createClient()
  const email = String(formData.get('email') ?? '')
  const password = String(formData.get('password') ?? '')

  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) redirect('/login?error=' + encodeURIComponent(error.message))

  redirect('/dashboard')
}

export async function signUp(formData: FormData) {
  const supabase = await createClient()
  const email = String(formData.get('email') ?? '')
  const password = String(formData.get('password') ?? '')
  const fullName = String(formData.get('full_name') ?? '')
  const planRaw = String(formData.get('plan') ?? 'privato')
  const plan = ['privato', 'azienda', 'pro'].includes(planRaw) ? planRaw : 'privato'

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, plan } },
  })

  if (error)
    redirect('/signup?plan=' + plan + '&error=' + encodeURIComponent(error.message))

  redirect('/onboarding')
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
