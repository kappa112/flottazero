import { NextResponse } from 'next/server'
import JSZip from 'jszip'
import { requireUser } from '@/utils/context'
import { createAdminClient } from '@/utils/supabase/admin'

export const dynamic = 'force-dynamic'

function cell(value: unknown) {
  const s = value === null || value === undefined ? '' : String(value)
  return '"' + s.replace(/"/g, '""') + '"'
}

function toCsv(headers: string[], rows: unknown[][]) {
  return (
    '\uFEFF' +
    [headers.map(cell).join(';'), ...rows.map((r) => r.map(cell).join(';'))].join('\r\n')
  )
}

export async function GET() {
  const { user } = await requireUser()
  const admin = createAdminClient()

  const { data: memberships } = await admin
    .from('company_members')
    .select('company_id, role, created_at')
    .eq('user_id', user.id)

  const ids = (memberships ?? []).map((m) => m.company_id)

  const { data: profile } = await admin
    .from('profiles')
    .select('full_name, email, created_at')
    .eq('id', user.id)
    .maybeSingle()

  const { data: vehicles } = ids.length
    ? await admin
        .from('vehicles')
        .select('id, company_id, plate, make, model, year, odometer, type, assigned_to, deleted_at, created_at')
        .in('company_id', ids)
    : { data: [] as any[] }

  const vids = (vehicles ?? []).map((v: any) => v.id)

  const [companies, members, deadlines, records, documents, logs] = await Promise.all([
    ids.length
      ? admin
          .from('companies')
          .select('name, vat, address, zip, city, province, plan, created_at')
          .in('id', ids)
      : Promise.resolve({ data: [] as any[] }),
    ids.length
      ? admin
          .from('company_members')
          .select('company_id, user_id, role, created_at, profiles(email, full_name)')
          .in('company_id', ids)
      : Promise.resolve({ data: [] as any[] }),
    vids.length
      ? admin
          .from('deadlines')
          .select('vehicle_id, kind, due_date, status, created_at')
          .in('vehicle_id', vids)
      : Promise.resolve({ data: [] as any[] }),
    vids.length
      ? admin
          .from('maintenance_records')
          .select('vehicle_id, performed_on, description, supplier, amount, odometer, created_at')
          .in('vehicle_id', vids)
      : Promise.resolve({ data: [] as any[] }),
    vids.length
      ? admin
          .from('documents')
          .select('vehicle_id, kind, file_name, file_path, mime, size_bytes, created_at, deleted_at')
          .in('vehicle_id', vids)
      : Promise.resolve({ data: [] as any[] }),
    ids.length
      ? admin
          .from('activity_log')
          .select('company_id, user_id, action, entity, created_at')
          .in('company_id', ids)
          .limit(5000)
      : Promise.resolve({ data: [] as any[] }),
  ])

  const zip = new JSZip()
  const stamp = new Date().toISOString().slice(0, 10)

  zip.file(
    'LEGGIMI.txt',
    'Esportazione dei dati di ' + (user.email ?? '') + ' del ' + stamp + '.\nCSV separati da punto e virgola, UTF-8.\n'
  )

  zip.file(
    'profilo.csv',
    toCsv(['Nome', 'Email', 'Registrato il'], [[profile?.full_name, profile?.email, profile?.created_at]])
  )

  zip.file(
    'aziende.csv',
    toCsv(
      ['Ragione sociale', 'Partita IVA', 'Indirizzo', 'CAP', 'Citta', 'Provincia', 'Piano', 'Creata il'],
      (companies.data ?? []).map((c: any) => [c.name, c.vat, c.address, c.zip, c.city, c.province, c.plan, c.created_at])
    )
  )
    zip.file(
    'membri.csv',
    toCsv(
      ['Azienda', 'Email', 'Ruolo', 'Dal'],
      (members.data ?? []).map((m: any) => [m.company_id, m.profiles?.email, m.role, m.created_at])
    )
  )

  zip.file(
    'mezzi.csv',
    toCsv(
      ['Targa', 'Marca', 'Modello', 'Anno', 'Km', 'Tipo', 'Assegnato a', 'Archiviato', 'Creato il'],
      (vehicles ?? []).map((v: any) => [v.plate, v.make, v.model, v.year, v.odometer, v.type, v.assigned_to, v.deleted_at, v.created_at])
    )
  )

  zip.file(
    'scadenze.csv',
    toCsv(
      ['Mezzo', 'Tipo', 'Scadenza', 'Stato', 'Creata il'],
      (deadlines.data ?? []).map((d: any) => [d.vehicle_id, d.kind, d.due_date, d.status, d.created_at])
    )
  )

  zip.file(
    'manutenzioni.csv',
    toCsv(
      ['Mezzo', 'Data', 'Intervento', 'Fornitore', 'Importo', 'Km', 'Creata il'],
      (records.data ?? []).map((r: any) => [r.vehicle_id, r.performed_on, r.description, r.supplier, r.amount, r.odometer, r.created_at])
    )
  )
  zip.file('documenti.csv',
    toCsv(
      ['Mezzo', 'Tipo', 'Nome file', 'Percorso', 'MIME', 'Byte', 'Caricato il', 'Eliminato il'],
      (documents.data ?? []).map((d: any) => [d.vehicle_id, d.kind, d.file_name, d.file_path, d.mime, d.size_bytes, d.created_at, d.deleted_at])
    )
  )

  zip.file(
    'attivita.csv',
    toCsv(
      ['Azienda', 'Utente', 'Azione', 'Entità', 'Quando'],
      (logs.data ?? []).map((l: any) => [l.company_id, l.user_id, l.action, l.entity, l.created_at])
    )
  )

  const data = await zip.generateAsync({ type: 'uint8array' })
  const blob = new Blob([data as unknown as BlobPart], { type: 'application/zip' })

  return new NextResponse(blob, {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="flottazero-dati-' + stamp + '.zip"',
    },
  })
}