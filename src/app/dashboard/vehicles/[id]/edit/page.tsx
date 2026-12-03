import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireCompany } from '@/utils/context'
import { updateVehicle } from './actions'

const inputClass =
  'mt-1 w-full rounded-lg border border-[var(--border)] px-3 py-2 text-[var(--text)] outline-none focus:border-blue-500'

type Member = { user_id: string; full_name: string | null; email: string | null }

export default async function EditVehiclePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string }>
}) {
  const { id } = await params
  const { error } = await searchParams
  const { supabase, membership } = await requireCompany()
  const isAdmin = membership.role === 'admin'

  const { data: vehicle } = await supabase.from('vehicles').select('*').eq('id', id).maybeSingle()
  if (!vehicle) notFound()

  const { data: membersData, error: membersError } = await supabase.rpc('list_company_members', {
    p_company_id: membership.company_id,
  })

  const members = ((membersData ?? []) as Member[]).map((m) => ({
    id: m.user_id,
    label: m.full_name || m.email || m.user_id,
  }))

  return (
    <main className="min-h-screen bg-[var(--bg)] text-[var(--text)] p-6">
      <div className="mx-auto max-w-lg">
        <Link href={'/dashboard/vehicles/' + id} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]">
          &larr; Torna al veicolo
        </Link>

        <div className="mt-4 rounded-xl bg-[var(--surface)] p-8 shadow">
          <h1 className="text-xl font-bold text-[var(--text)]">Modifica veicolo</h1>

          {error && (
            <p className="mt-4 rounded-lg bg-red-400/10 p-3 text-sm text-red-200">{error}</p>
          )}

          {membersError && (
            <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
              Elenco utenti non disponibile: {membersError.message}
            </p>
          )}

          <form action={updateVehicle} className="mt-6 space-y-4">
            <input type="hidden" name="id" value={vehicle.id} />

            <div>
              <label className="text-sm font-medium text-[var(--muted)]">Targa</label>
              <input name="plate" type="text" required defaultValue={vehicle.plate} className={inputClass} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-[var(--muted)]">Marca</label>
                <input name="make" type="text" defaultValue={vehicle.make ?? ''} className={inputClass} />
              </div>
              <div>
                <label className="text-sm font-medium text-[var(--muted)]">Modello</label>
                <input name="model" type="text" defaultValue={vehicle.model ?? ''} className={inputClass} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-[var(--muted)]">Anno</label>
                <input name="year" type="number" defaultValue={vehicle.year ?? ''} className={inputClass} />
              </div>
              <div>
                <label className="text-sm font-medium text-[var(--muted)]">Km</label>
                <input name="odometer" type="number" defaultValue={vehicle.odometer ?? ''} className={inputClass} />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-[var(--muted)]">Tipo</label>
              <select name="type" defaultValue={vehicle.type} className={inputClass}>
                <option value="auto">Auto</option>
                <option value="furgone">Furgone</option>
                <option value="camion">Camion</option>
                <option value="motrice">Motrice</option>
                <option value="trattore">Trattore</option>
                <option value="rimorchio">Rimorchio</option>
                <option value="moto">Moto</option>
                <option value="altro">Altro</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-[var(--muted)]">Assegnato a</label>
              <select name="assigned_to" defaultValue={vehicle.assigned_to ?? ''} disabled={!isAdmin} className={inputClass}>
                <option value="">Nessuno</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-[var(--muted)]">{isAdmin ? members.length + ' utenti in elenco' : 'Solo il titolare può riassegnare'}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-[var(--muted)]">Note</label>
              <textarea name="notes" rows={3} defaultValue={vehicle.notes ?? ''} className={inputClass} />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 font-semibold text-neutral-950 hover:brightness-110"
            >
              Salva modifiche
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
