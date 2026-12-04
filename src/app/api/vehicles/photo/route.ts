import { NextResponse } from 'next/server'
import { requireCompany } from '@/utils/context'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const { supabase, user, membership } = await requireCompany()
  const id = new URL(request.url).searchParams.get('id')

  if (!id) return NextResponse.json({ error: 'Mezzo mancante' }, { status: 400 })

  const { data } = await supabase
    .from('vehicles')
    .select('photo_path, company_id, assigned_to')
    .eq('id', id)
    .eq('company_id', membership.company_id)
    .maybeSingle()

  if (!data?.photo_path) return NextResponse.json({ error: 'Foto assente' }, { status: 404 })
  if (membership.role !== 'admin' && data.assigned_to !== user.id) {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 403 })
  }

  const { data: signed } = await supabase.storage.from('documenti').createSignedUrl(data.photo_path, 300)

  if (!signed?.signedUrl) return NextResponse.json({ error: 'URL non generato' }, { status: 500 })

  return NextResponse.redirect(signed.signedUrl)
}