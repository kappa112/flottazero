'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export async function acceptInvitation(formData: FormData) {
  const token = String(formData.get('token') ?? '')
  const supabase = await createClient()
  const { data } = await supabase.rpc('accept_invitation', { p_token: token })
  if (data === 'ok') redirect('/dashboard')
  redirect('/invito/' + token + '?error=' + encodeURIComponent(String(data)))
}
