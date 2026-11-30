'use server'

import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient } from '@/utils/supabase/server'

export async function sendReset(formData: FormData) {
  const supabase = await createClient()
  const email = String(formData.get('email') ?? '').trim()

  if (!email) {
    redirect('/password-dimenticata?error=' + encodeURIComponent('Inserisci la tua email'))
  }

  const h = await headers()
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL ?? 'http://' + (h.get('host') ?? 'localhost:3000')

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: origin + '/auth/callback?next=/reset-password',
  })

  if (error) {
    redirect('/password-dimenticata?error=' + encodeURIComponent(error.message))
  }

  redirect('/password-dimenticata?sent=1')
}