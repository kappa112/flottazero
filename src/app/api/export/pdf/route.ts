import { NextResponse } from 'next/server'
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import { requireCompany } from '@/utils/context'

const MONTHS = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre']
const SIZE: [number, number] = [595.28, 841.89]

type Row = {
  performed_on: string
  description: string | null
  supplier: string | null
  doc_kind: string | null
  amount: number | null
  vehicles: { plate: string } | null
}

function itDate(iso: string) {
  const parts = iso.split('-')
  return parts.length === 3 ? parts[2] + '/' + parts[1] + '/' + parts[0] : iso
}

function money(n: number) {
  const [int, dec] = n.toFixed(2).split('.')
  return int.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + dec + ' EUR'
}

export async function GET(request: Request) {
  const { supabase, user, membership } = await requireCompany()
  const isAdmin = membership.role === 'admin'

  const { data: planRow } = await supabase
    .from('companies')
    .select('plan')
    .eq('id', membership.company_id)
    .maybeSingle()

  if (!['azienda', 'pro'].includes(planRow?.plan ?? '')) {
    return NextResponse.redirect(new URL('/dashboard/plan', request.url))
 }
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
  const fromParam = sp.get('from') ?? ''
  const toParam = sp.get('to') ?? ''
  const rangeFrom = /^\d{4}-\d{2}-\d{2}$/.test(fromParam) ? fromParam : month + '-01'
  const rangeTo = /^\d{4}-\d{2}-\d{2}$/.test(toParam) ? toParam : month + '-' + String(lastDay).padStart(2, '0')

  const vehicle = sp.get('vehicle') ?? ''
  const kind = sp.get('kind') ?? ''
  const term = (sp.get('q') ?? '').trim().replace(/,/g, ' ')

  let vehiclePlate: string | null = null
  let vehicleLabel: string | null = null
  if (vehicle) {
    const { data: vRow } = await supabase.from('vehicles').select('plate, make, model').eq('id', vehicle).maybeSingle()
    vehiclePlate = vRow?.plate ?? null
    vehicleLabel = [vRow?.make, vRow?.model].filter(Boolean).join(' ') || null
  }

  const filters: string[] = []
  if (kind) filters.push('tipo: ' + kind)
  if (term) filters.push('ricerca: ' + term)

  let q = supabase
    .from('maintenance_records')
    .select('performed_on, description, supplier, doc_kind, amount, vehicles!inner(plate, company_id, assigned_to)')
    .eq('vehicles.company_id', membership.company_id).is('vehicles.deleted_at', null)
    .gte('performed_on', rangeFrom)
    .lte('performed_on', rangeTo)
    .order('performed_on', { ascending: false })

  if (!isAdmin) q = q.eq('vehicles.assigned_to', user.id)
  if (vehicle) q = q.eq('vehicles.id', vehicle)
  if (kind) q = q.eq('doc_kind', kind)
  if (term) q = q.or('description.ilike.%' + term + '%,supplier.ilike.%' + term + '%,doc_kind.ilike.%' + term + '%')

  const { data } = await q
  const rows = (data ?? []) as unknown as Row[]
  const total = rows.reduce((s, r) => s + Number(r.amount ?? 0), 0)

  const { data: company } = await supabase
    .from('companies')
    .select('name, vat, address, zip, city, province, logo_path')
    .eq('id', membership.company_id)
    .maybeSingle()

  const pdf = await PDFDocument.create()
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold)

  const dark = rgb(0.07, 0.09, 0.11)
  const cyan = rgb(0.13, 0.39, 0.78)
  const muted = rgb(0.42, 0.45, 0.5)
  const line = rgb(0.88, 0.9, 0.92)
  const zebra = rgb(0.955, 0.975, 1)
  const white = rgb(1, 1, 1)
  const deep = rgb(0.12, 0.25, 0.55)

  let brandLogo: Awaited<ReturnType<typeof pdf.embedPng>> | null = null

  try {
    const res = await fetch(new URL('/icon-192.png', request.url).toString())
    if (res.ok) brandLogo = await pdf.embedPng(new Uint8Array(await res.arrayBuffer()))
  } catch {
    brandLogo = null
  }


  const cols = [
    { label: 'DATA', x: 48, w: 52, align: 'left' as const },
    { label: 'MEZZO', x: 100, w: 54, align: 'left' as const },
    { label: 'TIPO', x: 154, w: 60, align: 'left' as const },
    { label: 'INTERVENTO', x: 214, w: 156, align: 'left' as const },
    { label: 'FORNITORE', x: 370, w: 110, align: 'left' as const },
    { label: 'IMPORTO', x: 480, w: 67.28, align: 'right' as const },
  ]

  function fit(text: string, width: number, size: number, f: PDFFont) {
    if (f.widthOfTextAtSize(text, size) <= width) return text
    let t = text
    while (t.length > 0 && f.widthOfTextAtSize(t + '...', size) > width) t = t.slice(0, -1)
    return t + '...'
  }

  function right(text: string, size: number, f: PDFFont, xEnd: number, y: number, color = dark) {
    page.drawText(text, { x: xEnd - f.widthOfTextAtSize(text, size), y, size, font: f, color })
  }

  let page: PDFPage = pdf.addPage(SIZE)
  let cursor = 0

  function newPage(first: boolean) {
    if (!first) page = pdf.addPage(SIZE)
    page.drawRectangle({ x: 0, y: 781.89, width: 595.28, height: 60, color: cyan })
    page.drawRectangle({ x: 0, y: 779.89, width: 595.28, height: 2, color: dark })
    if (brandLogo) {
      const dim = brandLogo.scaleToFit(29, 29)
      page.drawImage(brandLogo, { x: 48, y: 797 + (29 - dim.height) / 2, width: dim.width, height: dim.height })
    }

    page.drawText('FlottaZero', { x: brandLogo ? 85 : 48, y: 810, size: 14, font: bold, color: white })
    page.drawText('Gestione parco mezzi', { x: brandLogo ? 85 : 48, y: 798, size: 7.5, font, color: rgb(0.82, 0.89, 1) })

    page.drawLine({ start: { x: 48, y: 772 }, end: { x: 547.28, y: 772 }, thickness: 0.5, color: line })
    page.drawText('Riepilogo spese', { x: 48, y: 745, size: 18, font: bold, color: dark })

    if (first) {
      const lines = [
        { text: fit(company?.name ?? 'Azienda', 210, 9, bold), size: 9, font: bold, color: dark },
        ...(company?.vat ? [{ text: 'P. IVA ' + company.vat, size: 7.5, font, color: muted }] : []),
        ...(company?.address ? [{ text: company.address, size: 7.5, font, color: muted }] : []),
        ...(company?.zip || company?.city
          ? [{ text: [(company?.zip ?? ''), (company?.city ?? '')].filter(Boolean).join(' '), size: 7.5, font, color: muted }]
          : []),
        ...(company?.province ? [{ text: '(' + company.province + ')', size: 7.5, font, color: muted }] : []),
        { text: user.email ?? '', size: 7.5, font, color: muted },
        { text: now.toLocaleDateString('it-IT'), size: 7.5, font, color: muted },
      ]

      let ly = 740
      for (const l of lines) {
        right(l.text, l.size, l.font, 548, ly, l.color)
        ly -= 9
      }
    }

    if (first) {
      const scope = vehicle
        ? ' di ' + (vehicleLabel ?? 'mezzo') + ' ' + (vehiclePlate ?? '')
        : " dell'intera flotta"
      const oggetto = 'Spese' + scope + ' dal ' + itDate(rangeFrom) + ' al ' + itDate(rangeTo) + ' - ' + rows.length + (rows.length === 1 ? ' voce' : ' voci')
      page.drawText(fit(oggetto, 430, 10, bold), { x: 48, y: 676, size: 10, font: bold, color: dark })
      if (filters.length) {
        page.drawText('Sono riportate solo le voci che rispettano il filtro indicato.', { x: 48, y: 663, size: 7, font, color: muted })
      }
    }
    page.drawRectangle({ x: 48, y: 640, width: 499.28, height: 18, color: cyan })
    for (const c of cols) {
      if (c.align === 'right') right(c.label, 8, bold, c.x + c.w, 645, white)
      else page.drawText(c.label, { x: c.x, y: 645, size: 8, font: bold, color: white })
    }
    cursor = 628
  }

  newPage(true)

  const groups = new Map<string, Row[]>()
  for (const r of rows) {
    const key = r.performed_on.slice(0, 7)
    const arr = groups.get(key) ?? []
    arr.push(r)
    groups.set(key, arr)
  }

  let grand = 0

  const keys = [...groups.keys()].sort()
  for (const key of keys) {
    const list = (groups.get(key) ?? []).sort((a, b) => a.performed_on.localeCompare(b.performed_on))
    const [gy, gm] = key.split('-').map(Number)
    const need = list.length * 18 + 60
    if (cursor - need < 95) newPage(false)
    page.drawRectangle({ x: 48, y: cursor - 4, width: 499.28, height: 18, color: rgb(0.93, 0.96, 0.99) })
    page.drawText(MONTHS[gm - 1] + ' ' + gy, { x: 52, y: cursor, size: 9, font: bold, color: deep })
    cursor -= 20

    let sub = 0

    list.forEach((r, i) => {
    if (cursor < 95) newPage(false)
    if (i % 2 === 1) page.drawRectangle({ x: 48, y: cursor - 5, width: 499.28, height: 18, color: zebra })
    const values = [
      itDate(r.performed_on),
      r.vehicles?.plate ?? '-',
      r.doc_kind ?? '-',
      r.description ?? '-',
      r.supplier ?? '-',
      money(Number(r.amount ?? 0)),
    ]
    values.forEach((v, ci) => {
      const c = cols[ci]
      const isAmount = ci === 5
      const f = isAmount ? bold : font
      const text = fit(v, c.w - 4, 7.5, f)
      if (c.align === 'right') right(text, 7.5, f, c.x + c.w, cursor, isAmount ? deep : muted)
      else page.drawText(text, { x: c.x, y: cursor, size: 7.5, font: f, color: muted })
    })
    sub += Number(r.amount ?? 0)
    grand += Number(r.amount ?? 0)
    page.drawLine({ start: { x: 48, y: cursor - 6 }, end: { x: 547.28, y: cursor - 6 }, thickness: 0.4, color: rgb(0.87, 0.91, 0.98) })
    cursor -= 18
    })

    cursor -= 8
    if (cursor < 140) newPage(false)
    page.drawLine({ start: { x: 348, y: cursor + 10 }, end: { x: 547.28, y: cursor + 10 }, thickness: 1, color: cyan })
    right('Totale ' + MONTHS[gm - 1] + ': ' + money(sub), 9, bold, 547.28, cursor, deep)
    cursor -= 34
  }

  if (rows.length === 0) {
    page.drawText('Nessuna spesa per i filtri selezionati.', { x: 48, y: cursor, size: 9, font, color: muted })
    cursor -= 34
  }

  if (cursor < 120) newPage(false)
  page.drawLine({ start: { x: 348, y: cursor + 4 }, end: { x: 547.28, y: cursor + 4 }, thickness: 1, color: cyan })
  page.drawRectangle({ x: 348, y: cursor - 34, width: 199.28, height: 36, color: rgb(0.9, 0.94, 1) })
  page.drawText('Totale periodo', { x: 360, y: cursor - 14, size: 9, font: bold, color: muted })
  right(money(grand), 12, bold, 536, cursor - 28, deep)

  const pages = pdf.getPages()
  pages.forEach((p, i) => {
    p.drawLine({ start: { x: 48, y: 52 }, end: { x: 547.28, y: 52 }, thickness: 0.5, color: cyan })
    p.drawText('FlottaZero - documento generato il ' + now.toLocaleString('it-IT'), { x: 48, y: 40, size: 7, font, color: muted })
    const label = 'Pagina ' + (i + 1) + ' di ' + pages.length
    p.drawText(label, { x: 547.28 - font.widthOfTextAtSize(label, 7), y: 40, size: 7, font, color: muted })
  })

  const bytes = await pdf.save()
  return new NextResponse(new Uint8Array(bytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="spese-' + rangeFrom + '_' + rangeTo + '.pdf"',
    },
  })
}
