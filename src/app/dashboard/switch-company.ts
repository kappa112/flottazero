'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireUser } from '@/utils/context'

export async function switchCompany(formData: FormData) {
  const { supabase, user } = await requireUser()
  const companyId = String(formData.get('company_id') ?? '')

  const { data } = await supabase
    .from('company_members')
    .select('company_id')
    .eq('user_id', user.id)
    .eq('company_id', companyId)
    .maybeSingle()

  if (!data) redirect('/dashboard')

  await supabase.from('profiles').update({ active_company_id: companyId }).eq('id', user.id)
  revalidatePath('/dashboard')
  redirect('/dashboard')
}