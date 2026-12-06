import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireCompany } from '@/utils/context'
import { getLocale, pick } from '@/utils/i18n'
import {
  addDeadline,
  completeDeadline,
  addMaintenance,
  uploadDocument,
  deleteDocument,
  deleteVehicle,
  restoreVehicle,
  uploadPhoto,
  deletePhoto,
  updateMaintenance,
  deleteMaintenance,
} from './actions'
import Pager from '@/components/pager'
import DocUpload from '@/components/doc-upload'
import PhotoUpload from '@/components/photo-upload'
import SelectMenu from '@/components/select-menu'

type Deadline = { id: string; kind: string; due_date: string; status: string }

const inputClass =
  'mt-1 w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-blue-500'

function daysUntil(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00')
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.round((d.getTime() - today.getTime()) / 86400000)
}

function euro(n: number) {
  const [int, dec] = n.toFixed(2).split('.')
  return int.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + dec + ' EUR'
}

function dotClass(days: number) {
  if (days < 0) return 'bg-red-400/100'
  if (days <= 15) return 'bg-orange-500'
  if (days <= 30) return 'bg-yellow-400'
  return 'bg-green-400/100'
}

export default async function VehiclePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string; page?: string; dpage?: string }>
}) {
  const { id } = await params
  const { error, page: pageParam, dpage: dPageParam } = await searchParams
  const DPAGE_SIZE = 5
  const dPage = Math.max(1, Number(dPageParam) || 1)
  const PAGE_SIZE = 10
  const page = Math.max(1, Number(pageParam) || 1)
  const mFrom = (page - 1) * PAGE_SIZE
  const { supabase, user, membership } = await requireCompany()
  const isAdmin = membership.role === 'admin'
  const locale = await getLocale()
  const t = (it: string, en: string) => pick(locale, it, en)

  const { data: vehicle } = await supabase.from('vehicles').select('*').eq('id', id).maybeSingle()
  if (!vehicle) notFound()

  const { data: membersData } = await supabase.rpc('list_company_members', {
    p_company_id: vehicle.company_id,
  })
  const members = (membersData ?? []) as { user_id: string; full_name: string | null; email: string | null }[]
  const driver = members.find((m) => m.user_id === vehicle.assigned_to)

  const photoUrl = vehicle.photo_path ? '/api/vehicles/photo?id=' + vehicle.id : null

  const { data: deadlinesData } = await supabase
    .from('deadlines')
    .select('id, kind, due_date, status')
    .eq('vehicle_id', id)
    .order('due_date')

  const deadlines = (deadlinesData ?? []) as Deadline[]
  const activeAll = deadlines.filter((d) => d.status === 'attiva')
  const dLastPage = Math.max(1, Math.ceil(activeAll.length / DPAGE_SIZE))
  const active = activeAll.slice((dPage - 1) * DPAGE_SIZE, (dPage - 1) * DPAGE_SIZE + DPAGE_SIZE)

  const { data: docsData } = await supabase
    .from('documents')
    .select('id, kind, file_name, file_path, uploaded_by, created_at')
    .eq('vehicle_id', id)
    .order('created_at', { ascending: false })

  const documents = docsData ?? []

  const { data: maintenanceData, count: mCount } = await supabase
    .from('maintenance_records')
    .select('id, performed_on, description, amount, odometer, supplier, doc_kind', { count: 'exact' })
    .eq('vehicle_id', id)
    .order('performed_on', { ascending: false })
    .range(mFrom, mFrom + PAGE_SIZE - 1)

  const maintenance = maintenanceData ?? []
  const { data: allRecords } = await supabase
    .from('maintenance_records')
    .select('amount, odometer, performed_on')
    .eq('vehicle_id', id)
  const totalSpent = (allRecords ?? []).reduce((sum, m) => sum + Number(m.amount ?? 0), 0)

  const since = new Date()
  since.setMonth(since.getMonth() - 12)
  const sinceIso = since.toISOString().slice(0, 10)
  const windowRows = (allRecords ?? []).filter((r) => (r.performed_on ?? '') >= sinceIso)
  const odo = windowRows
    .map((r) => r.odometer)
    .filter((n): n is number => typeof n === 'number')
  const windowKm = odo.length >= 2 ? Math.max(...odo) - Math.min(...odo) : 0
  const windowSpent = windowRows.reduce((sum, r) => sum + Number(r.amount ?? 0), 0)
  const costPerKm = windowKm >= 100 ? windowSpent / windowKm : null
  const mTotal = mCount ?? 0
  const mLastPage = Math.max(1, Math.ceil(mTotal / PAGE_SIZE))

  return (
    <main className="min-h-screen bg-[var(--bg)] text-[var(--text)] p-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]">
          &larr; Torna alla dashboard
        </Link>

        {error && (
          <p className="rounded-lg bg-red-400/10 p-3 text-sm text-red-200">{error}</p>
        )}

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 flex-1 items-start gap-4">
              {photoUrl && (
                <img src={photoUrl} alt="" className="h-24 w-36 shrink-0 rounded-xl object-cover" />
              )}
              <div className="min-w-0">
                <h1 className="text-2xl font-bold tracking-wide">{vehicle.plate}</h1>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {[vehicle.make, vehicle.model].filter(Boolean).join(' ') || t('Dati non inseriti', 'Details missing')}
                </p>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Guidatore:{' '}
                  <span className="text-[var(--text)]">
                    {driver ? driver.full_name || driver.email : t('non assegnato', 'not assigned')}
                  </span>
                </p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  {vehicle.deleted_at && (
                    <span className="rounded-full bg-amber-400/15 px-3 py-1 text-amber-300">{t('archiviato', 'archived')}</span>
                  )}
                  <span className="rounded-full bg-[var(--bg)] px-3 py-1 capitalize">{vehicle.type}</span>
                  {vehicle.year && (
                    <span className="rounded-full bg-[var(--bg)] px-3 py-1">{vehicle.year}</span>
                  )}
                  {vehicle.odometer && (
                    <span className="rounded-full bg-[var(--bg)] px-3 py-1">{vehicle.odometer} km</span>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-center">
                  <div>
                    <p className="text-xs text-[var(--muted)]">{t('Costo per km', 'Cost per km')}</p>
                    <p className="mt-1 text-lg font-bold text-cyan-300">
                      {costPerKm === null ? '-' : euro(costPerKm)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[var(--muted)]">{t('Km percorsi 12 mesi', 'Km driven, 12 months')}</p>
                    <p className="mt-1 text-lg font-bold">{windowKm.toLocaleString('it-IT')}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[var(--muted)]">{t('Spesa 12 mesi', 'Spend, 12 months')}</p>
                    <p className="mt-1 text-lg font-bold">{euro(windowSpent)}</p>
                  </div>
                </div>
                {costPerKm === null && (
                  <p className="mt-2 text-xs text-[var(--muted)]">
                    {t(
                      'Servono almeno due letture del contachilometri negli ultimi 12 mesi.',
                      'Needs at least two odometer readings in the last 12 months.'
                    )}
                  </p>
                )}
              </div>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-2">
              <Link href={'/dashboard/vehicles/' + vehicle.id + '/edit'} className="rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-3 py-1.5 text-sm font-semibold text-neutral-950 hover:brightness-110">{t('Modifica', 'Edit')}</Link>
              {isAdmin && (vehicle.deleted_at ? (
                <form action={restoreVehicle}>
                  <input type="hidden" name="id" value={vehicle.id} />
                  <button type="submit" className="rounded-lg border border-cyan-400/40 px-3 py-1.5 text-sm text-cyan-500">{t('Ripristina', 'Restore')}</button>
                </form>
              ) : (
                <form action={deleteVehicle}>
                  <input type="hidden" name="id" value={vehicle.id} />
                  <button type="submit" className="rounded-lg border border-red-400/30 px-3 py-1.5 text-sm text-red-400 hover:bg-red-400/10">{t('Archivia', 'Archive')}</button>
                </form>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <PhotoUpload vehicleId={vehicle.id} hasPhoto={Boolean(vehicle.photo_path)} en={locale === 'en'} />
            {vehicle.photo_path && (
              <form action={deletePhoto}>
                <input type="hidden" name="vehicle_id" value={vehicle.id} />
                <button type="submit" className="rounded-lg border border-red-400/30 px-2.5 py-2.5 text-xs text-red-400 hover:bg-red-400/10">
                  Rimuovi foto
                </button>
              </form>
            )}
          </div>
        </div>

        <section className="rounded-xl border-t-2 border-t-cyan-400/70 bg-[var(--surface)] p-6 shadow-sm">
          <h2 className="font-semibold text-cyan-500">{t('Scadenze', 'Deadlines')}</h2>

          {active.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--muted)]">Nessuna scadenza attiva.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {active.map((d) => {
                const days = daysUntil(d.due_date)
                return (
                  <li key={d.id} className="flex items-center gap-3 rounded-lg bg-[var(--surface)] p-3">
                    <span className={'h-2.5 w-2.5 shrink-0 rounded-full ' + dotClass(days)} />
                    <div className="flex-1">
                      <p className="text-sm font-medium capitalize text-[var(--text)]">{d.kind}</p>
                      <p className="text-xs text-[var(--muted)]">
                        {new Date(d.due_date + 'T00:00:00').toLocaleDateString(locale === 'en' ? 'en-GB' : 'it-IT')} -{' '}
                        {days < 0 ? t('scaduta', 'overdue') : days === 0 ? t('oggi', 'today') : t('tra ' + days + ' giorni', 'in ' + days + ' days')}
                      </p>
                    </div>
                    <form action={completeDeadline}>
                      <input type="hidden" name="id" value={d.id} />
                      <input type="hidden" name="vehicle_id" value={vehicle.id} />
                      <button
                        type="submit"
                        className="rounded-lg border border-[var(--border)] px-2 py-2.5 text-xs text-[var(--muted)] hover:bg-[var(--surface)]"
                      >
                        {t('Fatto', 'Done')}
                      </button>
                    </form>
                  </li>
                )
              })}
            </ul>
          )}
            <Pager
              page={dPage}
              lastPage={dLastPage}
              prev={dPage > 1 ? '/dashboard/vehicles/' + vehicle.id + '?dpage=' + (dPage - 1) : null}
              next={dPage < dLastPage ? '/dashboard/vehicles/' + vehicle.id + '?dpage=' + (dPage + 1) : null}
              prevLabel={t('Precedente', 'Previous')}
              nextLabel={t('Successiva', 'Next')}
              pageFormat={t('Pagina {p} di {l}', 'Page {p} of {l}')}
            />

          <form action={addDeadline} className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--border)] pt-4">
            <input type="hidden" name="vehicle_id" value={vehicle.id} />
            <div>
              <label className="text-xs font-medium text-[var(--muted)]">{t('Tipo', 'Type')}</label>
              <div className="mt-1">
                <SelectMenu
                  name="kind"
                  defaultValue="assicurazione"
                  className="w-full justify-between"
                  options={[
                    { value: 'assicurazione', label: t('Assicurazione', 'Insurance') },
                    { value: 'bollo', label: t('Bollo', 'Road tax') },
                    { value: 'revisione', label: t('Revisione', 'Inspection') },
                    { value: 'tagliando', label: t('Tagliando', 'Service') },
                    { value: 'altro', label: t('Altro', 'Other') },
                  ]}
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--muted)]">{t('Data', 'Date')}</label>
              <input name="due_date" type="date" required className={inputClass} />
            </div>
            <div className="col-span-2">
              <button
                type="submit"
                className="w-full rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-sm font-medium text-[var(--text)] hover:brightness-110"
              >
                {t('Aggiungi scadenza', 'Add deadline')}
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-xl border-t-2 border-t-cyan-400/70 bg-[var(--surface)] p-6 shadow-sm">
          <h2 className="font-semibold text-cyan-500">{t('Documenti', 'Documents')}</h2>

          {documents.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--muted)]">{t('Nessun documento caricato.', 'No document uploaded.')}</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {documents.map((d) => (
                <li key={d.id} className="flex items-center gap-3 rounded-lg bg-[var(--surface)] p-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-[var(--text)]">{d.file_name ?? t('Documento', 'Document')}</p>
                    <p className="text-xs capitalize text-[var(--muted)]">{d.kind}</p>
                  </div>
                  <a
                      href={'/api/documents/open?id=' + d.id}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border border-cyan-400/40 px-2.5 py-2.5 text-xs font-medium text-cyan-500 hover:bg-cyan-400/10"
                    >
                      Apri
                    </a>
                  <form action={deleteDocument}>
                    <input type="hidden" name="id" value={d.id} />
                    <input type="hidden" name="path" value={d.file_path} />
                    <input type="hidden" name="vehicle_id" value={vehicle.id} />
                    <button type="submit" className="rounded-lg border border-red-400/30 px-2.5 py-2.5 text-xs text-red-400 hover:bg-red-400/10">
                      Elimina
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}

          <DocUpload vehicleId={vehicle.id} en={locale === 'en'} />
        </section>

        <section id="manutenzioni" className="rounded-xl border-t-2 border-t-cyan-400/70 bg-[var(--surface)] p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-cyan-500">{t('Manutenzioni e spese', 'Jobs and expenses')}</h2>
            <p className="text-sm text-[var(--muted)]">
              Totale: <span className="font-semibold text-[var(--text)]">{totalSpent.toFixed(2)} EUR</span>
            </p>
          </div>

          {maintenance.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--muted)]">{t('Nessun intervento registrato.', 'No job recorded.')}</p>
          ) : (
            <ul className="mt-4 divide-y divide-neutral-100">
              {maintenance.map((m) => (
                  <li key={m.id} className="py-2">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm text-[var(--text)]">{m.description}</p>
                        <p className="text-xs text-[var(--muted)]">
                          {new Date(m.performed_on + 'T00:00:00').toLocaleDateString(locale === 'en' ? 'en-GB' : 'it-IT')}
                          {m.supplier ? ' - ' + m.supplier : ''}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm font-medium text-[var(--text)]">
                        {Number(m.amount).toFixed(2)} EUR
                      </p>
                    </div>
                    <details className="mt-1">
                      <summary className="cursor-pointer text-xs text-cyan-500">{t('Modifica', 'Edit')}</summary>
                      <form action={updateMaintenance} className="mt-2 grid grid-cols-2 gap-2">
                        <input type="hidden" name="vehicle_id" value={vehicle.id} />
                        <input type="hidden" name="id" value={m.id} />
                        <div className="col-span-2">
                          <input name="description" type="text" required defaultValue={m.description} className={inputClass} />
                        </div>
                        <input name="performed_on" type="date" defaultValue={m.performed_on} className={inputClass} />
                        <input name="amount" type="text" defaultValue={String(m.amount ?? 0)} className={inputClass} />
                        <input name="odometer" type="number" inputMode="numeric" required defaultValue={String(m.odometer ?? '')} placeholder={t('Chilometri', 'Odometer')} className={inputClass} />
                        <input name="supplier" type="text" defaultValue={m.supplier ?? ''} placeholder="Fornitore" className={inputClass} />
                        <input name="doc_kind" type="text" defaultValue={m.doc_kind ?? ''} placeholder="Tipo" className={inputClass} />
                        <div className="col-span-2">
                          <button type="submit" className="rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-1.5 text-xs font-semibold text-neutral-950">
                            {t('Salva', 'Save')}
                          </button>
                        </div>
                      </form>
                      <form action={deleteMaintenance} className="mt-2">
                        <input type="hidden" name="vehicle_id" value={vehicle.id} />
                        <input type="hidden" name="id" value={m.id} />            <button type="submit" className="rounded-lg border border-red-400/30 px-3 py-1 text-xs text-red-400 hover:bg-red-400/10">
                          Elimina intervento
                        </button>
                      </form>
                    </details>
                  </li>
                ))}
            </ul>          )}
            <Pager
              page={page}
              lastPage={mLastPage}
              prev={page > 1 ? '/dashboard/vehicles/' + vehicle.id + '?page=' + (page - 1) : null}
              next={page < mLastPage ? '/dashboard/vehicles/' + vehicle.id + '?page=' + (page + 1) : null}
              prevLabel={t('Precedente', 'Previous')}
              nextLabel={t('Successiva', 'Next')}
              pageFormat={t('Pagina {p} di {l}', 'Page {p} of {l}')}
            />

          <form action={addMaintenance} className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--border)] pt-4">
            <input type="hidden" name="vehicle_id" value={vehicle.id} />
            <div className="col-span-2">
              <label className="text-xs font-medium text-[var(--muted)]">{t('Descrizione', 'Description')}</label>
              <input name="description" type="text" required className={inputClass} />
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--muted)]">{t('Tipo documento', 'Document type')}</label>
              <div className="mt-1">
                <SelectMenu
                  name="doc_kind"
                  defaultValue="fattura"
                  className="w-full justify-between"
                  options={[
                    { value: 'fattura', label: t('Fattura', 'Invoice') },
                    { value: 'assicurazione', label: t('Assicurazione', 'Insurance') },
                    { value: 'revisione', label: t('Revisione', 'Inspection') },
                    { value: 'tagliando', label: t('Tagliando', 'Service') },
                    { value: 'carburante', label: t('Carburante', 'Fuel') },
                    { value: 'altro', label: t('Altro', 'Other') },
                  ]}
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--muted)]">{t('Data', 'Date')}</label>
              <input name="performed_on" type="date" className={inputClass} />
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--muted)]">{t('Importo (EUR)', 'Amount (EUR)')}</label>
              <input name="amount" type="text" inputMode="decimal" className={inputClass} />
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--muted)]">{t('Chilometri', 'Odometer')}</label>
              <input name="odometer" type="number" inputMode="numeric" min={vehicle.odometer ?? 0} required className={inputClass} />
            </div>
            <div className="col-span-2">
              <label className="text-xs font-medium text-[var(--muted)]">{t('Fornitore (facoltativo)', 'Supplier (optional)')}</label>
              <input name="supplier" type="text" className={inputClass} />
            </div>
            <div className="col-span-2">
              <button
                type="submit"
                className="w-full rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface)]"
              >
                {t('Registra intervento', 'Log job')}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  )
}



