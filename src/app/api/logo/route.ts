import { NextResponse } from 'next/server'
import { requireCompany } from '@/utils/context'

export const dynamic = 'force-dynamic'

export async function GET() {
  const { supabase, membership } = await requireCompany()

  const { data } = await supabase
    .from('companies')
    .select('logo_path')
    .eq('id', membership.company_id)
    .maybeSingle()

  if (!data?.logo_path) return NextResponse.json({ error: 'Logo assente' }, { status: 404 })

  const { data: signed } = await supabase.storage.from('loghi').createSignedUrl(data.logo_path, 300)

  if (!signed?.signedUrl) return NextResponse.json({ error: 'URL non generato' }, { status: 500 })

  return NextResponse.redirect(signed.signedUrl)
}