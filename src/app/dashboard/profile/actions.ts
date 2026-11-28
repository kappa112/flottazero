'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireUser } from '@/utils/context'

export async function updateProfile(formData: FormData) {
  const { supabase, user } = await requireUser()
  const fullName = String(formData.get('full_name') ?? '').trim()

  const { error } = await supabase
    .from('profiles')
    .update({ full_name: fullName || null })
    .eq('id', user.id)

  if (error) redirect('/dashboard/profile?error=' + encodeURIComponent(error.message))

  revalidatePath('/dashboard/profile')
  redirect('/dashboard/profile?ok=' + encodeURIComponent('Nome aggiornato'))
}

export async function changePassword(formData: FormData) {
  const { supabase } = await requireUser()
  const password = String(formData.get('password') ?? '')

  if (password.length < 6) {
    redirect('/dashboard/profile?error=' + encodeURIComponent('La password deve avere almeno 6 caratteri'))
  }

  const { error } = await supabase.auth.updateUser({ password })

  if (error) redirect('/dashboard/profile?error=' + encodeURIComponent(error.message))

  redirect('/dashboard/profile?ok=' + encodeURIComponent('Password aggiornata'))
}
