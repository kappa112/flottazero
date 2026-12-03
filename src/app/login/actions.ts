'use server'

import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient } from '@/utils/supabase/server'

export async function signIn(formData: FormData) {
  const supabase = await createClient()
  const email = String(formData.get('email') ?? '')
  const password = String(formData.get('password') ?? '')
  const next = String(formData.get('next') ?? '')
  const target = next.startsWith('/') ? next : '/dashboard'

  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) redirect('/login?error=' + encodeURIComponent(error.message))

  redirect(target)
}

export async function signUp(formData: FormData) {
  const supabase = await createClient()
  const email = String(formData.get('email') ?? '')
  const password = String(formData.get('password') ?? '')
  const fullName = String(formData.get('full_name') ?? '')
  const planRaw = String(formData.get('plan') ?? 'privato')
  const plan = ['privato', 'azienda', 'pro'].includes(planRaw) ? planRaw : 'privato'
  const next = String(formData.get('next') ?? '')
  const target = next.startsWith('/') ? next : '/onboarding'

  const h = await headers()
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://' + (h.get('host') ?? 'localhost:3000')

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, plan },
      emailRedirectTo: origin + '/auth/callback?next=' + encodeURIComponent(target),
    },
  })

  if (error) redirect('/signup?plan=' + plan + '&error=' + encodeURIComponent(error.message) + '&next=' + encodeURIComponent(next))

  if (!data.session) {
    redirect('/verifica-email?email=' + encodeURIComponent(email) + '&next=' + encodeURIComponent(target))
  }

  redirect(target)
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
