import Link from 'next/link'
import { redirect } from 'next/navigation'
import { requireCompany } from '@/utils/context'
import { getLocale, pick } from '@/utils/i18n'

const MONTHS = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic']

function money(n: number) {
  return n.toFixed(2).replace('.', ',') + ' EUR'
}

type Row = {
  amount: number | null
  performed_on: string
  doc_kind: string | null
  vehicles: { id: string; plate: string } | null
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ y?: string }>
}) {
  const { supabase, user, membership } = await requireCompany()
  const isAdmin = membership.role === 'admin'
  const locale = await getLocale()
  const t = (it: string, en: string) => pick(locale, it, en)

  const { data: company } = await supabase
    .from('companies')
    .select('plan')
    .eq('id', membership.company_id)
    .maybeSingle()

  if (company?.plan !== 'pro') redirect('/dashboard/plan')

  const { y } = await searchParams
  const year = /^\d{4}$/.test(y ?? '') ? Number(y) : new Date().getFullYear()

  let q = supabase
    .from('maintenance_records')
    .select('amount, performed_on, doc_kind, vehicles!inner(id, plate, company_id, assigned_to)')
    .eq('vehicles.company_id', membership.company_id)
    .gte('performed_on', year + '-01-01')
    .lte('performed_on', year + '-12-31')

  if (!isAdmin) q = q.eq('vehicles.assigned_to', user.id)

  const { data } = await q
  const rows = (data ?? []) as unknown as Row[]

  const byMonth = Array.from({ length: 12 }, () => 0)
  const byVehicle = new Map<string, { plate: string; total: number }>()
  const byKind = new Map<string, number>()
  let total = 0

  for (const r of rows) {
    const amount = Number(r.amount ?? 0)
    total += amount
    const m = Number(r.performed_on.slice(5, 7)) - 1
    if (m >= 0 && m < 12) byMonth[m] += amount
    if (r.vehicles) {
      const cur = byVehicle.get(r.vehicles.id) ?? { plate: r.vehicles.plate, total: 0 }
      cur.total += amount
      byVehicle.set(r.vehicles.id, cur)
    }
    const kind = r.doc_kind || 'altro'
    byKind.set(kind, (byKind.get(kind) ?? 0) + amount)
  }

  const maxMonth = Math.max(1, ...byMonth)
  const maxVehicle = Math.max(1, ...Array.from(byVehicle.values()).map((v) => v.total))
  const maxKind = Math.max(1, ...Array.from(byKind.values()))

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i)

  return (
    <main className="min-h-screen bg-[var(--bg)] p-6 text-[var(--text)]">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]"
        >
          &larr; {t('Torna alla dashboard', 'Back to dashboard')}
        </Link>

        <h1 className="mt-4 text-xl font-bold text-cyan-500">{t('Report', 'Reports')}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {t('Andamento delle spese per', 'Spending trend for')} {year}. {t('Solo il piano Pro.', 'Pro plan only.')}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {years.map((yy) => (
            <Link
              key={yy}
              href={'/dashboard/reports?y=' + yy}
              className={
                'rounded-lg px-3 py-1.5 text-sm transition ' +
                (yy === year
                  ? 'bg-gradient-to-r from-cyan-400 to-blue-500 font-semibold text-neutral-950'
                  : 'border border-[var(--border)] text-[var(--muted)] hover:bg-[var(--surface)]')
              }
            >
              {yy}
            </Link>
          ))}
        </div>

        <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-sm text-[var(--muted)]">{t('Totale speso nel', 'Total spent in')} {year}</p>
          <p className="mt-1 text-2xl font-bold">{money(total)}</p>
          <p className="mt-1 text-xs text-[var(--muted)]">{rows.length} {t('interventi registrati', 'jobs recorded')}</p>
        </div>

        <section className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="text-sm font-semibold text-cyan-500">{t('Andamento mensile', 'Monthly trend')}</h2>
          <div className="mt-4 flex h-40 items-end gap-1.5">
            {byMonth.map((value, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className="w-full rounded-t bg-gradient-to-t from-cyan-500/70 to-cyan-400"
                  style={{ height: Math.max(2, (value / maxMonth) * 140) + 'px' }}
                  title={money(value)}
                />
                <span className="text-[10px] text-[var(--muted)]">{MONTHS[i]}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="text-sm font-semibold text-cyan-500">{t('Per mezzo', 'Per vehicle')}</h2>
          {byVehicle.size === 0 ? (
            <p className="mt-2 text-sm text-[var(--muted)]">Nessun dato.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {Array.from(byVehicle.entries())
                .sort((a, b) => b[1].total - a[1].total)
                .map(([id, v]) => (
                  <li key={id}>
                    <div className="flex items-center justify-between text-sm">
                      <Link href={'/dashboard/vehicles/' + id} className="font-medium">
                        {v.plate}
                      </Link>
                      <span>{money(v.total)}</span>
                    </div>
                    <div className="mt-1 h-1.5 rounded bg-[var(--bg)]">
                      <div
                        className="h-1.5 rounded bg-cyan-400"
                        style={{ width: (v.total / maxVehicle) * 100 + '%' }}
                      />
                    </div>
                  </li>
                ))}
            </ul>
          )}
        </section>

        <section className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="text-sm font-semibold text-cyan-500">{t('Per categoria', 'Per category')}</h2>
          {byKind.size === 0 ? (
            <p className="mt-2 text-sm text-[var(--muted)]">Nessun dato.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {Array.from(byKind.entries())
                .sort((a, b) => b[1] - a[1])
                .map(([kind, value]) => (
                  <li key={kind}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="capitalize">{kind}</span>
                      <span>{money(value)}</span>
                    </div>
                    <div className="mt-1 h-1.5 rounded bg-[var(--bg)]">
                      <div
                        className="h-1.5 rounded bg-blue-500"
                        style={{ width: (value / maxKind) * 100 + '%' }}
                      />
                    </div>
                  </li>
                ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}