import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export type Membership = {
  company_id: string
  role: 'admin' | 'member'
  companies: { name: string } | null
}

export async function requireUser() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  return { supabase, user }
}

export async function requireCompany() {
  const { supabase, user } = await requireUser()

  const { data } = await supabase
    .from('company_members')
    .select('company_id, role, companies(name)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle()

  const membership = data as Membership | null
  if (!membership) redirect('/onboarding')

  return { supabase, user, membership }
}
