'use server'

import { revalidatePath } from 'next/cache'
import { requireCompany } from '@/utils/context'

export async function setPlan(formData: FormData) {
  const { supabase, user, membership } = await requireCompany()
  const plan = String(formData.get('plan') ?? '')
  if (!['privato', 'azienda', 'pro'].includes(plan)) return

  await supabase
    .from('companies')
    .update({ plan })
    .eq('id', membership.company_id)
    .eq('created_by', user.id)

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/plan')
}