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

  const { data: prof } = await supabase
    .from('profiles')
    .select('active_company_id')
    .eq('id', user.id)
    .maybeSingle()

  const active = prof?.active_company_id ?? null

  const { data } = await supabase
    .from('company_members')
    .select('company_id, role, companies(name)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })

  const rows = (data ?? []) as unknown as Membership[]
  if (rows.length === 0) redirect('/onboarding')

  const membership = (active && rows.find((r) => r.company_id === active)) || rows[0]

  return { supabase, user, membership, memberships: rows }
}
