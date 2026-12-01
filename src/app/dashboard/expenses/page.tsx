import Link from 'next/link'
import { requireCompany } from '@/utils/context'

type Row = {
  id: string
  performed_on: string
  description: string | null
  supplier: string | null
  amount: number | null
  vehicles: { id: string; plate: string } | null
}

function money(n: number) {
  return n.toFixed(2) + ' EUR'
}

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>
}) {
  const { supabase, user, membership } = await requireCompany()
  const isAdmin = membership.role === 'admin'
  const { month: monthParam } = await searchParams

  const now = new Date()
  const current = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0')
  let latestQ = supabase
    .from('maintenance_records')
    .select('performed_on, vehicles!inner(company_id, assigned_to)')
    .eq('vehicles.company_id', membership.company_id)
    .order('performed_on', { ascending: false })
    .limit(1)
  if (!isAdmin) latestQ = latestQ.eq('vehicles.assigned_to', user.id)
  const { data: latest } = await latestQ.maybeSingle()
  const fallback = latest?.performed_on ? latest.performed_on.slice(0, 7) : current
  const month = /^\d{4}-\d{2}$/.test(monthParam ?? '') ? monthParam! : fallback
  const [y, m] = month.split('-').map(Number)
  const from = month + '-01'
  const lastDay = new Date(y, m, 0).getDate()
  const to = month + '-' + String(lastDay).padStart(2, '0')

  let q = supabase
    .from('maintenance_records')
    .select('id, performed_on, description, supplier, amount, vehicles!inner(id, plate, company_id, assigned_to)')
    .eq('vehicles.company_id', membership.company_id)
    .gte('performed_on', from)
    .lte('performed_on', to)
    .order('performed_on', { ascending: false })

  if (!isAdmin) q = q.eq('vehicles.assigned_to', user.id)

  const { data, error: rowsError } = await q
  const rows = (data ?? []) as unknown as Row[]

  let yearQ = supabase
    .from('maintenance_records')
    .select('amount, vehicles!inner(company_id, assigned_to)')
    .eq('vehicles.company_id', membership.company_id)
    .gte('performed_on', y + '-01-01')
    .lte('performed_on', y + '-12-31')

  if (!isAdmin) yearQ = yearQ.eq('vehicles.assigned_to', user.id)

  const { data: yearData } = await yearQ
  const yearTotal = ((yearData ?? []) as any[]).reduce((s, r) => s + Number(r.amount ?? 0), 0)

  const monthTotal = rows.reduce((s, r) => s + Number(r.amount ?? 0), 0)

  const perVehicle = new Map<string, { plate: string; total: number }>()
  for (const r of rows) {
    if (!r.vehicles) continue
    const cur = perVehicle.get(r.vehicles.id) ?? { plate: r.vehicles.plate, total: 0 }
    cur.total += Number(r.amount ?? 0)
    perVehicle.set(r.vehicles.id, cur)
  }

  return (
    <main className="min-h-screen bg-[#12161c] text-neutral-100 p-6">
      <div className="mx-auto max-w-4xl">
        <Link href="/dashboard" className="text-sm text-neutral-400">
          &larr; Torna alla dashboard
        </Link>

        <h1 className="mt-4 text-xl font-bold text-white">Spese</h1>
        <p className="mt-1 text-sm text-neutral-400">
          {isAdmin ? 'Tutte le spese del parco mezzi.' : 'Le spese dei mezzi assegnati a te.'}
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-white/[0.06] p-5 shadow-sm">
            <p className="text-sm text-neutral-400">Totale mese</p>
            <p className="mt-1 text-2xl font-bold text-white">{money(monthTotal)}</p>
          </div>
          <div className="rounded-xl bg-white/[0.06] p-5 shadow-sm">
            <p className="text-sm text-neutral-400">Totale anno {y}</p>
            <p className="mt-1 text-2xl font-bold text-white">{money(yearTotal)}</p>
          </div>
        </div>

        <form method="get" className="mt-6 flex items-center gap-3">
          <input
            name="month"
            type="month"
            defaultValue={month}
            className="rounded-lg border border-white/15 bg-white/[0.06] px-3 py-2 text-sm text-white"
          />
          <button
            type="submit"
            className="rounded-lg border border-white/15 bg-white/[0.06] px-4 py-2 text-sm text-neutral-200 hover:bg-white/[0.06]"
          >
            Vai
          </button>
        </form>

        {perVehicle.size > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {Array.from(perVehicle.entries()).map(([id, v]) => (
              <Link
                key={id}
                href={'/dashboard/vehicles/' + id}
                className="rounded-lg bg-white/[0.06] px-3 py-1.5 text-xs text-neutral-300 shadow-sm"
              >
                {v.plate}: {money(v.total)}
              </Link>
            ))}
          </div>
        )}

        {rows.length === 0 ? (
          <p className="mt-6 rounded-xl border border-dashed border-white/15 bg-white/[0.06] p-10 text-center text-neutral-400">
            {rowsError ? rowsError.message : 'Nessuna spesa registrata in questo mese.'}
          </p>
        ) : (
          <div className="mt-6 overflow-hidden rounded-xl bg-white/[0.06] shadow-sm">
            <table className="w-full text-sm">
              <thead className="bg-white/[0.06] text-left text-xs uppercase tracking-wide text-neutral-400">
                <tr>
                  <th className="px-4 py-3">Data</th>
                  <th className="px-4 py-3">Mezzo</th>
                  <th className="px-4 py-3">Intervento</th>
                  <th className="px-4 py-3 text-right">Importo</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t border-white/10">
                    <td className="px-4 py-3 text-neutral-300">{r.performed_on}</td>
                    <td className="px-4 py-3">
                      {r.vehicles ? (
                        <Link
                          href={'/dashboard/vehicles/' + r.vehicles.id}
                          className="font-medium text-white"
                        >
                          {r.vehicles.plate}
                        </Link>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="px-4 py-3 text-neutral-300">
                      {[r.description, r.supplier].filter(Boolean).join(' - ') || '-'}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-white">
                      {money(Number(r.amount ?? 0))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  )
}
