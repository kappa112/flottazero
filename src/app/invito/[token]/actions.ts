'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export async function acceptInvitation(formData: FormData) {
  const token = String(formData.get('token') ?? '')
  const supabase = await createClient()
  const { error } = await supabase.rpc('accept_invite', { p_token: token })
  if (!error) redirect('/dashboard')
  redirect('/invito/' + token + '?error=' + encodeURIComponent(error.message))
}