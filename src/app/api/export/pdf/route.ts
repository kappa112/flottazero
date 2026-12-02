import { NextResponse } from 'next/server'
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import { requireCompany } from '@/utils/context'

const MONTHS = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre']

type Row = {
  performed_on: string
  description: string | null
  supplier: string | null
  doc_kind: string | null
  amount: number | null
  vehicles: { plate: string } | null
}

function money(n: number) {
  return n.toFixed(2).replace('.', ',') + ' EUR'
}

export async function GET(request: Request) {
  const { supabase, user, membership } = await requireCompany()
  const isAdmin = membership.role === 'admin'
  const sp = new URL(request.url).searchParams

  const now = new Date()
  const current = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0')
  const mParam = sp.get('m') ?? ''
  const yParam = sp.get('y') ?? ''
  const composed = /^\d{4}$/.test(yParam) && /^\d{2}$/.test(mParam) ? yParam + '-' + mParam : ''
  const monthParam = sp.get('month') ?? ''
  const month = composed || (/^\d{4}-\d{2}$/.test(monthParam) ? monthParam : current)
  const [yy, mm] = month.split('-').map(Number)
  const lastDay = new Date(yy, mm, 0).getDate()

  const vehicle = sp.get('vehicle') ?? ''
  const kind = sp.get('kind') ?? ''
  const term = (sp.get('q') ?? '').trim().replace(/,/g, ' ')

  let q = supabase
    .from('maintenance_records')
    .select('performed_on, description, supplier, doc_kind, amount, vehicles!inner(plate, company_id, assigned_to)')
    .eq('vehicles.company_id', membership.company_id)
    .gte('performed_on', month + '-01')
    .lte('performed_on', month + '-' + String(lastDay).padStart(2, '0'))
    .order('performed_on', { ascending: false })

  if (!isAdmin) q = q.eq('vehicles.assigned_to', user.id)
  if (vehicle) q = q.eq('vehicles.id', vehicle)
  if (kind) q = q.eq('doc_kind', kind)
  if (term) q = q.or('description.ilike.%' + term + '%,supplier.ilike.%' + term + '%,doc_kind.ilike.%' + term + '%')

  const { data } = await q
  const rows = (data ?? []) as unknown as Row[]
  const total = rows.reduce((s, r) => s + Number(r.amount ?? 0), 0)

  const pdf = await PDFDocument.create()
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
  const dark = rgb(0.07, 0.09, 0.11)
  const muted = rgb(0.42, 0.45, 0.5)
  const cyan = rgb(0.13, 0.85, 0.93)

  const cols = [
    { label: 'Data', x: 48, w: 66 },
    { label: 'Mezzo', x: 114, w: 70 },
    { label: 'Tipo', x: 184, w: 78 },
    { label: 'Intervento', x: 262, w: 196 },
    { label: 'Importo', x: 458, w: 90 },
  ]

  function fit(text: string, width: number, size: number, f: PDFFont) {
    let t = text
    while (t.length > 0 && f.widthOfTextAtSize(t, size) > width) t = t.slice(0, -1)
    return t
  }

  let page: PDFPage = pdf.addPage([595.28, 841.89])
  let cursor = 0

  function newPage() {
    page = pdf.addPage([595.28, 841.89])
    page.drawRectangle({ x: 0, y: 838, width: 595.28, height: 4, color: cyan })
    page.drawText('FlottaZero', { x: 48, y: 812, size: 13, font: bold, color: cyan })
    page.drawText('Riepilogo spese', { x: 48, y: 796, size: 11, font: bold, color: dark })
    page.drawText(MONTHS[mm - 1] + ' ' + yy, { x: 48, y: 781, size: 9, font, color: muted })
    page.drawRectangle({ x: 48, y: 762, width: 500, height: 16, color: rgb(0.94, 0.97, 0.98) })
    for (const c of cols) {
      page.drawText(c.label, { x: c.x, y: 767, size: 8, font: bold, color: rgb(0.25, 0.35, 0.4) })
    }
    cursor = 752
  }

  newPage()

  for (const r of rows) {
    if (cursor < 70) newPage()
    const values = [
      r.performed_on,
      r.vehicles?.plate ?? '-',
      r.doc_kind ?? '-',
      [r.description, r.supplier].filter(Boolean).join(' - ') || '-',
      money(Number(r.amount ?? 0)),
    ]
    values.forEach((v, i) => {
      const c = cols[i]
      page.drawText(fit(v, c.w, 8.5, font), { x: c.x, y: cursor, size: 8.5, font, color: i === 4 ? dark : muted })
    })
    page.drawLine({ start: { x: 48, y: cursor - 4 }, end: { x: 548, y: cursor - 4 }, thickness: 0.5, color: rgb(0.9, 0.92, 0.94) })
    cursor -= 17
  }

  if (rows.length === 0) {
    page.drawText('Nessuna spesa per i filtri selezionati.', { x: 48, y: cursor, size: 9, font, color: muted })
    cursor -= 24
  }

  if (cursor < 70) newPage()
  page.drawLine({ start: { x: 48, y: cursor + 6 }, end: { x: 548, y: cursor + 6 }, thickness: 1, color: cyan })
  page.drawText(rows.length + ' voci', { x: 48, y: cursor - 8, size: 9, font, color: muted })
  page.drawText('Totale', { x: 458, y: cursor - 8, size: 10, font: bold, color: dark })
  page.drawText(money(total), { x: 458, y: cursor - 22, size: 10, font: bold, color: dark })

  const bytes = await pdf.save()
  return new NextResponse(new Uint8Array(bytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="spese-' + month + '.pdf"',
    },
  })
}
