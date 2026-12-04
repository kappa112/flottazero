import { NextResponse } from 'next/server'
import { requireCompany } from '@/utils/context'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const { supabase, user, membership } = await requireCompany()
  const id = new URL(request.url).searchParams.get('id')

  if (!id) return NextResponse.json({ error: 'Documento mancante' }, { status: 400 })

  const { data } = await supabase
    .from('documents')
    .select('file_path, vehicles!inner(company_id, assigned_to)')
    .eq('id', id)
    .eq('vehicles.company_id', membership.company_id)
    .maybeSingle()

  const doc = data as unknown as { file_path: string; vehicles: { assigned_to: string | null } } | null

  if (!doc) return NextResponse.json({ error: 'Documento non trovato' }, { status: 404 })
  if (membership.role !== 'admin' && doc.vehicles.assigned_to !== user.id) {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 403 })
  }

  const { data: signed } = await supabase.storage.from('documenti').createSignedUrl(doc.file_path, 300)

  if (!signed?.signedUrl) {
    return NextResponse.json({ error: 'URL non generato' }, { status: 500 })
  }

  return NextResponse.redirect(signed.signedUrl)
}