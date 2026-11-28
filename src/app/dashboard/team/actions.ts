'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireCompany } from '@/utils/context'

export async function addMember(formData: FormData) {
  const { supabase, membership } = await requireCompany()
  const email = String(formData.get('email') ?? '').trim()

  if (!email) redirect('/dashboard/team?error=' + encodeURIComponent('Inserisci una email'))

  const { error } = await supabase.rpc('add_company_member', {
    p_company_id: membership.company_id,
    p_email: email,
  })

  if (error) redirect('/dashboard/team?error=' + encodeURIComponent(error.message))

  revalidatePath('/dashboard/team')
  redirect('/dashboard/team')
}

export async function removeMember(formData: FormData) {
  const { supabase, membership } = await requireCompany()
  const userId = String(formData.get('user_id') ?? '')

  await supabase
    .from('company_members')
    .delete()
    .eq('company_id', membership.company_id)
    .eq('user_id', userId)

  revalidatePath('/dashboard/team')
  redirect('/dashboard/team')
}
