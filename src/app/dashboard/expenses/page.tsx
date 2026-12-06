import Link from 'next/link'
import Pager from '@/components/pager'
import { requireCompany } from '@/utils/context'
import SelectMenu from '@/components/select-menu'
import AutoFilterForm from '@/components/auto-filter-form'
import { getLocale, pick } from '@/utils/i18n'

type Row = {
  id: string
  performed_on: string
  description: string | null
  supplier: string | null
  doc_kind: string | null
  amount: number | null
  vehicles: { id: string; plate: string } | null
}

function money(n: number) {
  return n.toFixed(2) + ' EUR'
}

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; m?: string; y?: string; from?: string; to?: string; vehicle?: string; kind?: string; q?: string; page?: string }>
}) {
  const { supabase, user, membership } = await requireCompany()
  const isAdmin = membership.role === 'admin'
  const locale = await getLocale()
  const t = (it: string, en: string) => pick(locale, it, en)
  const { data: planRow } = await supabase
    .from('companies')
    .select('plan')
    .eq('id', membership.company_id)
    .maybeSingle()
  const canPdf = planRow?.plan === 'pro' || planRow?.plan === 'azienda'
  const { month: monthParam, m: mParam, y: yParam, from: fromParam, to: toParam, vehicle, kind, q: search = '', page: pageParam } = await searchParams
  const PAGE_SIZE = 25
  const page = Math.max(1, Number(pageParam) || 1)
  const pageFrom = (page - 1) * PAGE_SIZE

  const now = new Date()
  const current = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0')
  let latestQ = supabase
    .from('maintenance_records')
    .select('performed_on, vehicles!inner(company_id, assigned_to)')
    .eq('vehicles.company_id', membership.company_id).is('vehicles.deleted_at', null)
    .order('performed_on', { ascending: false })
    .limit(1)
  if (!isAdmin) latestQ = latestQ.eq('vehicles.assigned_to', user.id)
  const { data: latest } = await latestQ.maybeSingle()
  const fallback = latest?.performed_on ? latest.performed_on.slice(0, 7) : current
  const composed = /^\d{4}$/.test(yParam ?? '') && /^\d{2}$/.test(mParam ?? '') ? yParam + '-' + mParam : ''
  const month = composed || (/^\d{4}-\d{2}$/.test(monthParam ?? '') ? monthParam! : fallback)
  const [y, m] = month.split('-').map(Number)
  const rangeFrom = /^\d{4}-\d{2}-\d{2}$/.test(fromParam ?? '') ? fromParam! : month + '-01'
  const rangeTo = /^\d{4}-\d{2}-\d{2}$/.test(toParam ?? '')
    ? toParam!
    : month + '-' + String(new Date(y, m, 0).getDate()).padStart(2, '0')

  let vq = supabase.from('vehicles').select('id, plate').eq('company_id', membership.company_id).is('deleted_at', null).order('plate')
  if (!isAdmin) vq = vq.eq('assigned_to', user.id)
  const { data: vehicleList } = await vq
  const term = search.trim().replace(/,/g, ' ')
  const monthNames = pick(locale, ['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre'], ['January','February','March','April','May','June','July','August','September','October','November','December'])
  const monthOptions = monthNames.map((name, i) => ({ value: String(i + 1).padStart(2, '0'), label: name }))
  const yearOptions = Array.from(
    new Set([...Array.from({ length: 5 }, (_, i) => now.getFullYear() - i), Number(month.slice(0, 4))])
  )
    .sort((a, b) => b - a)
    .map((v) => ({ value: String(v), label: String(v) }))

  let q = supabase
    .from('maintenance_records')
    .select('id, performed_on, description, supplier, doc_kind, amount, vehicles!inner(id, plate, company_id, assigned_to)', { count: 'exact' })
    .eq('vehicles.company_id', membership.company_id).is('vehicles.deleted_at', null)
    .gte('performed_on', rangeFrom)
    .lte('performed_on', rangeTo)
    .order('performed_on', { ascending: false })

  if (!isAdmin) q = q.eq('vehicles.assigned_to', user.id)
  if (vehicle) q = q.eq('vehicles.id', vehicle)
  if (kind) q = q.eq('doc_kind', kind)
  if (term) q = q.or('description.ilike.%' + term + '%,supplier.ilike.%' + term + '%,doc_kind.ilike.%' + term + '%')
  q = q.range(pageFrom, pageFrom + PAGE_SIZE - 1)

  const { data, error: rowsError, count } = await q
  const rows = (data ?? []) as unknown as Row[]
  const total = count ?? 0
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const pageHref = (n: number) => {
    const sp = new URLSearchParams()
    sp.set('from', rangeFrom)
    sp.set('to', rangeTo)
    if (vehicle) sp.set('vehicle', vehicle)
    if (kind) sp.set('kind', kind)
    if (search) sp.set('q', search)
    sp.set('page', String(n))
    return '/dashboard/expenses?' + sp.toString()
  }

  let totalQ = supabase
    .from('maintenance_records')
    .select('amount, vehicles!inner(id, plate, company_id, assigned_to)')
    .eq('vehicles.company_id', membership.company_id).is('vehicles.deleted_at', null)
    .gte('performed_on', rangeFrom)
    .lte('performed_on', rangeTo)
  if (!isAdmin) totalQ = totalQ.eq('vehicles.assigned_to', user.id)
  if (vehicle) totalQ = totalQ.eq('vehicles.id', vehicle)
  if (kind) totalQ = totalQ.eq('doc_kind', kind)
  if (term) totalQ = totalQ.or('description.ilike.%' + term + '%,supplier.ilike.%' + term + '%,doc_kind.ilike.%' + term + '%')

  const { data: allData } = await totalQ
  const allRows = (allData ?? []) as any[]

  let yearQ = supabase
    .from('maintenance_records')
    .select('amount, vehicles!inner(company_id, assigned_to)')
    .eq('vehicles.company_id', membership.company_id).is('vehicles.deleted_at', null)
    .gte('performed_on', y + '-01-01')
    .lte('performed_on', y + '-12-31')

  if (!isAdmin) yearQ = yearQ.eq('vehicles.assigned_to', user.id)

  const { data: yearData } = await yearQ
  const yearTotal = ((yearData ?? []) as any[]).reduce((s, r) => s + Number(r.amount ?? 0), 0)

  const monthTotal = allRows.reduce((s, r) => s + Number(r.amount ?? 0), 0)

  const perVehicle = new Map<string, { plate: string; total: number }>()
  for (const r of allRows) {
    if (!r.vehicles) continue
    const cur = perVehicle.get(r.vehicles.id) ?? { plate: r.vehicles.plate, total: 0 }
    cur.total += Number(r.amount ?? 0)
    perVehicle.set(r.vehicles.id, cur)
  }

  return (
    <main className="min-h-screen bg-[var(--bg)] text-[var(--text)] p-6">
      <div className="mx-auto max-w-4xl">
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]">
          &larr; Torna alla dashboard
        </Link>

        <h1 className="mt-4 text-xl font-bold text-cyan-500">{t('Spese', 'Expenses')}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {isAdmin ? t('Tutte le spese del parco mezzi.', 'All expenses for the fleet.') : t('Le spese dei mezzi assegnati a te.', 'Expenses for the vehicles assigned to you.')}
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="border-t-2 border-t-cyan-400/70 rounded-xl bg-[var(--surface)] p-5 shadow-sm">
            <p className="text-sm font-medium text-cyan-500">{t('Totale mese', 'Monthly total')}</p>
            <p className="mt-1 text-2xl font-bold text-[var(--text)]">{money(monthTotal)}</p>
          </div>
          <div className="border-t-2 border-t-cyan-400/70 rounded-xl bg-[var(--surface)] p-5 shadow-sm">
            <p className="text-sm font-medium text-cyan-500">{t('Totale anno', 'Year total')} {y}</p>
            <p className="mt-1 text-2xl font-bold text-[var(--text)]">{money(yearTotal)}</p>
          </div>
        </div>

        <AutoFilterForm className="mt-6 flex flex-wrap items-center gap-3">
          <input
            name="q"
            type="search"
            defaultValue={search}
            placeholder={t('Cerca intervento o fornitore', 'Search job or supplier')}
            className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
          />
          <SelectMenu
            name="vehicle"
            autoSubmit
            defaultValue={vehicle ?? ''}
            options={[
              { value: '', label: t('Tutti i mezzi', 'All vehicles') },
              ...(vehicleList ?? []).map((v) => ({ value: v.id, label: v.plate })),
            ]}
          />
          <SelectMenu
            name="kind"
            autoSubmit
            defaultValue={kind ?? ''}
            options={[
              { value: '', label: t('Tutti i tipi', 'All types') },
              { value: 'fattura', label: t('Fattura', 'Invoice') },
              { value: 'assicurazione', label: t('Assicurazione', 'Insurance') },
              { value: 'revisione', label: t('Revisione', 'Inspection') },
              { value: 'tagliando', label: t('Tagliando', 'Service') },
              { value: 'carburante', label: t('Carburante', 'Fuel') },
              { value: 'altro', label: t('Altro', 'Other') },
            ]}
          />
          <input name="from" type="date" defaultValue={rangeFrom} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]" />
          <input name="to" type="date" defaultValue={rangeTo} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]" />

          <a
            href={
              canPdf
                ? '/api/export/pdf?from=' + rangeFrom + '&to=' + rangeTo + '&vehicle=' + (vehicle ?? '') + '&kind=' + (kind ?? '') + '&q=' + encodeURIComponent(term)
                : '/dashboard/plan'
            }
            target={canPdf ? '_blank' : undefined}
            rel="noreferrer"
            className="rounded-lg border border-cyan-400/40 px-4 py-2 text-sm font-medium text-cyan-500 transition hover:bg-cyan-400/10"
          >
            {canPdf ? 'PDF' : t('PDF (da Azienda)', 'PDF (Business plan)')}
          </a>
          {(vehicle || term || kind) && (
            <Link href={'/dashboard/expenses?month=' + month} className="text-xs text-[var(--muted)] underline">
              Azzera
            </Link>
          )}
        </AutoFilterForm>

        {perVehicle.size > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {Array.from(perVehicle.entries()).map(([id, v]) => (
              <Link
                key={id}
                href={'/dashboard/vehicles/' + id}
                className="rounded-lg bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--muted)] shadow-sm"
              >
                {v.plate}: {money(v.total)}
              </Link>
            ))}
          </div>
        )}

        {rows.length === 0 ? (
          <p className="mt-6 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 text-center text-[var(--muted)]">
            {rowsError ? rowsError.message : term || vehicle || kind ? t('Nessuna spesa corrisponde al filtro.', 'No expense matches the filter.') : t('Nessuna spesa registrata in questo mese.', 'No expense recorded this month.')}
          </p>
        ) : (
          <div className="mt-6 overflow-hidden border-t-2 border-t-cyan-400/70 rounded-xl bg-[var(--surface)] shadow-sm">
            <table className="w-full text-sm">
              <thead className="bg-[var(--surface)] text-left text-xs uppercase tracking-wide text-cyan-500">
                <tr>
                  <th className="px-4 py-3">{t('Data', 'Date')}</th>
                  <th className="px-4 py-3">{t('Mezzo', 'Vehicle')}</th>
                  <th className="px-4 py-3">{t('Intervento', 'Job')}</th>
                  <th className="px-4 py-3 text-right">{t('Importo', 'Amount')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t border-[var(--border)]">
                    <td className="px-4 py-3 text-[var(--muted)]">{r.performed_on}</td>
                    <td className="px-4 py-3">
                      {r.vehicles ? (
                        <Link
                          href={'/dashboard/vehicles/' + r.vehicles.id}
                          className="font-medium text-[var(--text)]"
                        >
                          {r.vehicles.plate}
                        </Link>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="px-4 py-3 text-[var(--muted)]">
                      {r.doc_kind && (
                        <span className="mr-2 rounded-full bg-[var(--bg)] px-2 py-0.5 text-xs capitalize text-[var(--text)]">
                          {r.doc_kind}
                        </span>
                      )}
                      {[r.description, r.supplier].filter(Boolean).join(' - ') || '-'}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-[var(--text)]">
                      {money(Number(r.amount ?? 0))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pager
          page={page}
          lastPage={lastPage}
          prev={page > 1 ? pageHref(page - 1) : null}
          next={page < lastPage ? pageHref(page + 1) : null}
          prevLabel={t('Precedente', 'Previous')}
          nextLabel={t('Successiva', 'Next')}
          pageFormat={t('Pagina {p} di {l}', 'Page {p} of {l}')}
        />
      </div>
    </main>
  )
}
