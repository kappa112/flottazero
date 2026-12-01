import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireCompany } from '@/utils/context'
import {
  addDeadline,
  completeDeadline,
  addMaintenance,
  uploadDocument,
  deleteDocument,
  deleteVehicle,
} from './actions'

type Deadline = { id: string; kind: string; due_date: string; status: string }

const inputClass =
  'mt-1 w-full rounded-lg border border-white/15 px-3 py-2 text-sm text-white outline-none focus:border-blue-500'

function daysUntil(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00')
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.round((d.getTime() - today.getTime()) / 86400000)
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
  searchParams: Promise<{ error?: string }>
}) {
  const { id } = await params
  const { error } = await searchParams
  const { supabase } = await requireCompany()

  const { data: vehicle } = await supabase.from('vehicles').select('*').eq('id', id).maybeSingle()
  if (!vehicle) notFound()

  const { data: deadlinesData } = await supabase
    .from('deadlines')
    .select('id, kind, due_date, status')
    .eq('vehicle_id', id)
    .order('due_date')

  const deadlines = (deadlinesData ?? []) as Deadline[]
  const active = deadlines.filter((d) => d.status === 'attiva')

  const { data: docsData } = await supabase
    .from('documents')
    .select('id, kind, file_name, file_path, created_at')
    .eq('vehicle_id', id)
    .order('created_at', { ascending: false })

  const documents = await Promise.all(
    (docsData ?? []).map(async (d) => {
      const { data } = await supabase.storage.from('documenti').createSignedUrl(d.file_path, 3600)
      return { ...d, url: data?.signedUrl ?? null }
    })
  )

  const { data: maintenanceData } = await supabase
    .from('maintenance_records')
    .select('id, performed_on, description, amount, supplier')
    .eq('vehicle_id', id)
    .order('performed_on', { ascending: false })

  const maintenance = maintenanceData ?? []
  const totalSpent = maintenance.reduce((sum, m) => sum + Number(m.amount ?? 0), 0)

  return (
    <main className="min-h-screen bg-[#12161c] text-neutral-100 p-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <Link href="/dashboard" className="text-sm text-neutral-400">
          &larr; Torna alla dashboard
        </Link>

        {error && (
          <p className="rounded-lg bg-red-400/10 p-3 text-sm text-red-200">{error}</p>
        )}

        <div className="rounded-xl bg-white/[0.06] p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-wide text-white">
                {vehicle.plate}
              </h1>
              <p className="mt-1 text-sm text-neutral-400">
                {[vehicle.make, vehicle.model].filter(Boolean).join(' ') || 'Dati non inseriti'}
              </p>
            </div>
            <Link href={'/dashboard/vehicles/' + vehicle.id + '/edit'} className="rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-3 py-1.5 text-sm font-medium text-white hover:brightness-110">Modifica</Link>
            <form action={deleteVehicle}>
              <input type="hidden" name="id" value={vehicle.id} />
              <button
                type="submit"
                className="rounded-lg border border-white/15 px-3 py-1.5 text-sm text-neutral-300 hover:bg-white/[0.06]"
              >
                Elimina
              </button>
            </form>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-[#12161c] text-neutral-100 px-3 py-1 capitalize text-neutral-300">
              {vehicle.type}
            </span>
            {vehicle.year && (
              <span className="rounded-full bg-[#12161c] text-neutral-100 px-3 py-1 text-neutral-300">
                {vehicle.year}
              </span>
            )}
            {vehicle.odometer && (
              <span className="rounded-full bg-[#12161c] text-neutral-100 px-3 py-1 text-neutral-300">
                {vehicle.odometer} km
              </span>
            )}
          </div>
        </div>

        <section className="rounded-xl bg-white/[0.06] p-6 shadow-sm">
          <h2 className="font-semibold text-white">Scadenze</h2>

          {active.length === 0 ? (
            <p className="mt-2 text-sm text-neutral-400">Nessuna scadenza attiva.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {active.map((d) => {
                const days = daysUntil(d.due_date)
                return (
                  <li key={d.id} className="flex items-center gap-3 rounded-lg bg-white/[0.06] p-3">
                    <span className={'h-2.5 w-2.5 shrink-0 rounded-full ' + dotClass(days)} />
                    <div className="flex-1">
                      <p className="text-sm font-medium capitalize text-white">{d.kind}</p>
                      <p className="text-xs text-neutral-400">
                        {new Date(d.due_date + 'T00:00:00').toLocaleDateString('it-IT')} -{' '}
                        {days < 0 ? 'scaduta' : days === 0 ? 'oggi' : 'tra ' + days + ' giorni'}
                      </p>
                    </div>
                    <form action={completeDeadline}>
                      <input type="hidden" name="id" value={d.id} />
                      <input type="hidden" name="vehicle_id" value={vehicle.id} />
                      <button
                        type="submit"
                        className="rounded-lg border border-white/15 px-2 py-1 text-xs text-neutral-300 hover:bg-white/[0.06]"
                      >
                        Fatto
                      </button>
                    </form>
                  </li>
                )
              })}
            </ul>
          )}

          <form action={addDeadline} className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
            <input type="hidden" name="vehicle_id" value={vehicle.id} />
            <div>
              <label className="text-xs font-medium text-neutral-300">Tipo</label>
              <select name="kind" defaultValue="assicurazione" className={inputClass}>
                <option value="assicurazione">Assicurazione</option>
                <option value="bollo">Bollo</option>
                <option value="revisione">Revisione</option>
                <option value="tagliando">Tagliando</option>
                <option value="altro">Altro</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-neutral-300">Data</label>
              <input name="due_date" type="date" required className={inputClass} />
            </div>
            <div className="col-span-2">
              <button
                type="submit"
                className="w-full rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-sm font-medium text-white hover:brightness-110"
              >
                Aggiungi scadenza
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-xl bg-white/[0.06] p-6 shadow-sm">
          <h2 className="font-semibold text-white">Documenti</h2>

          {documents.length === 0 ? (
            <p className="mt-2 text-sm text-neutral-400">Nessun documento caricato.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {documents.map((d) => (
                <li key={d.id} className="flex items-center gap-3 rounded-lg bg-white/[0.06] p-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-white">{d.file_name ?? 'Documento'}</p>
                    <p className="text-xs capitalize text-neutral-400">{d.kind}</p>
                  </div>
                  {d.url && (
                    <a
                      href={d.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-medium text-blue-600"
                    >
                      Apri
                    </a>
                  )}
                  <form action={deleteDocument}>
                    <input type="hidden" name="id" value={d.id} />
                    <input type="hidden" name="path" value={d.file_path} />
                    <input type="hidden" name="vehicle_id" value={vehicle.id} />
                    <button type="submit" className="text-xs text-neutral-400 hover:text-red-600">
                      Elimina
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}

          <form action={uploadDocument} className="mt-4 space-y-3 border-t border-white/10 pt-4">
            <input type="hidden" name="vehicle_id" value={vehicle.id} />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-neutral-300">Tipo</label>
                <select name="kind" defaultValue="assicurazione" className={inputClass}>
                  <option value="assicurazione">Assicurazione</option>
                  <option value="libretto">Libretto</option>
                  <option value="revisione">Revisione</option>
                  <option value="fattura">Fattura</option>
                  <option value="altro">Altro</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-neutral-300">File (PDF o foto, max 10 MB)</label>
                <input
                  name="file"
                  type="file"
                  accept="application/pdf,image/*"
                  className="mt-1 w-full text-xs text-neutral-300"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-neutral-200 hover:bg-white/[0.06]"
            >
              Carica documento
            </button>
          </form>
        </section>

        <section className="rounded-xl bg-white/[0.06] p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-white">Manutenzioni e spese</h2>
            <p className="text-sm text-neutral-400">
              Totale: <span className="font-semibold text-white">{totalSpent.toFixed(2)} EUR</span>
            </p>
          </div>

          {maintenance.length === 0 ? (
            <p className="mt-2 text-sm text-neutral-400">Nessun intervento registrato.</p>
          ) : (
            <ul className="mt-4 divide-y divide-neutral-100">
              {maintenance.map((m) => (
                <li key={m.id} className="flex items-start justify-between gap-4 py-2">
                  <div>
                    <p className="text-sm text-white">{m.description}</p>
                    <p className="text-xs text-neutral-400">
                      {new Date(m.performed_on + 'T00:00:00').toLocaleDateString('it-IT')}
                      {m.supplier ? ' - ' + m.supplier : ''}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-medium text-white">
                    {Number(m.amount).toFixed(2)} EUR
                  </p>
                </li>
              ))}
            </ul>
          )}

          <form action={addMaintenance} className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
            <input type="hidden" name="vehicle_id" value={vehicle.id} />
            <div className="col-span-2">
              <label className="text-xs font-medium text-neutral-300">Descrizione</label>
              <input name="description" type="text" required className={inputClass} />
            </div>
            <div>
              <label className="text-xs font-medium text-neutral-300">Data</label>
              <input name="performed_on" type="date" className={inputClass} />
            </div>
            <div>
              <label className="text-xs font-medium text-neutral-300">Importo (EUR)</label>
              <input name="amount" type="text" inputMode="decimal" className={inputClass} />
            </div>
            <div className="col-span-2">
              <label className="text-xs font-medium text-neutral-300">Fornitore (facoltativo)</label>
              <input name="supplier" type="text" className={inputClass} />
            </div>
            <div className="col-span-2">
              <button
                type="submit"
                className="w-full rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-neutral-200 hover:bg-white/[0.06]"
              >
                Registra intervento
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  )
}



