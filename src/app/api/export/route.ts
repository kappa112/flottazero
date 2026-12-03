import { NextResponse } from 'next/server'
import { requireCompany } from '@/utils/context'

function cell(value: unknown) {
  const s = value === null || value === undefined ? '' : String(value)
  return '"' + s.replace(/"/g, '""') + '"'
}

export async function GET(request: Request) {
  const { supabase, user, membership } = await requireCompany()
  const type = new URL(request.url).searchParams.get('type') ?? 'vehicles'
  const isAdmin = membership.role === 'admin'

  if (type === 'expenses') {
    let q = supabase
      .from('maintenance_records')
      .select('performed_on, description, supplier, amount, vehicles!inner(plate, company_id, assigned_to)')
      .eq('vehicles.company_id', membership.company_id).is('vehicles.deleted_at', null)
      .order('performed_on', { ascending: false })

    if (!isAdmin) q = q.eq('vehicles.assigned_to', user.id)

    const { data } = await q
    const rows = (data ?? []) as any[]
    const csv = [
      ['Data', 'Targa', 'Intervento', 'Fornitore', 'Importo'].map(cell).join(';'),
      ...rows.map((r) =>
        [r.performed_on, r.vehicles?.plate, r.description, r.supplier, r.amount].map(cell).join(';')
      ),
    ].join('\r\n')

    return new NextResponse('\uFEFF' + csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="spese.csv"',
      },
    })
  }

  let q = supabase
    .from('vehicles')
    .select('plate, make, model, year, odometer, type, assigned_to, deadlines(kind, due_date, status)')
    .eq('company_id', membership.company_id).is('deleted_at', null)
    .order('plate')

  if (!isAdmin) q = q.eq('assigned_to', user.id)

  const { data } = await q
  const rows = (data ?? []) as any[]

  const csv = [
    ['Targa', 'Marca', 'Modello', 'Anno', 'Km', 'Tipo', 'Prossima scadenza', 'Data scadenza'].map(cell).join(';'),
    ...rows.map((r) => {
      const active = (r.deadlines ?? [])
        .filter((d: any) => d.status === 'attiva')
        .sort((a: any, b: any) => a.due_date.localeCompare(b.due_date))
      return [r.plate, r.make, r.model, r.year, r.odometer, r.type, active[0]?.kind, active[0]?.due_date]
        .map(cell)
        .join(';')
    }),
  ].join('\r\n')

  return new NextResponse('\uFEFF' + csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="mezzi.csv"',
    },
  })
}