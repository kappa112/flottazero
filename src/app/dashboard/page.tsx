import Link from 'next/link'
import { requireCompany } from '@/utils/context'
import { signOut } from '@/app/login/actions'
import { switchCompany } from './switch-company'
import ThemeToggle from '@/components/theme-toggle'
import SelectMenu from '@/components/select-menu'
import AutoFilterForm from '@/components/auto-filter-form'
import { completeDeadline } from '@/app/dashboard/vehicles/[id]/actions'
import { getLocale, pick } from '@/utils/i18n'
import LangSwitch from '@/components/lang-switch'

type Deadline = { id: string; kind: string; due_date: string; status: string }

type Vehicle = {
  id: string
  plate: string
  make: string | null
  model: string | null
  type: string
  assigned_to: string | null
  deadlines: Deadline[]
}

type Member = { user_id: string; full_name: string | null; email: string | null }

function daysUntil(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00')
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.round((d.getTime() - today.getTime()) / 86400000)
}

function nextDeadline(vehicle: Vehicle) {
  const active = vehicle.deadlines.filter((d) => d.status === 'attiva')
  if (active.length === 0) return null
  return active.sort((a, b) => a.due_date.localeCompare(b.due_date))[0]
}

function euro(n: number) {
  const [int, dec] = n.toFixed(2).split('.')
  return int.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + dec + ' EUR'
}

function dotClass(days: number) {
  if (days < 0) return 'bg-red-500'
  if (days <= 15) return 'bg-orange-500'
  if (days <= 30) return 'bg-yellow-400'
  return 'bg-green-500'
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string }>
}) {
  const { q = '', filter = 'tutte' } = await searchParams
  const { supabase, user, membership, memberships } = await requireCompany()
  const companyId = membership.company_id
  const isAdmin = membership.role === 'admin'
  const locale = await getLocale()
  const t = (it: string, en: string) => pick(locale, it, en)

  const { data: planData } = await supabase
    .from('companies')
    .select('plan, subscription_status, trial_ends_at, logo_path')
    .eq('id', companyId)
    .single()
  const plan = (planData?.plan as string) ?? 'privato'
  const limits: Record<string, number> = { privato: 3, azienda: 20 }
  const limit = plan === 'pro' ? null : limits[plan] ?? 3
  const logoPath = (planData as { logo_path?: string | null } | null)?.logo_path ?? null
  const logoUrl = logoPath ? '/api/logo' : null
  const trialEnds = (planData as { trial_ends_at?: string | null } | null)?.trial_ends_at ?? null
  const onTrial = (planData as { subscription_status?: string | null } | null)?.subscription_status === 'trialing' && trialEnds
  const trialDays = trialEnds ? Math.ceil((new Date(trialEnds).getTime() - Date.now()) / 86400000) : 0

  const { count: companyTotal } = await supabase
    .from('vehicles')
    .select('id', { count: 'exact', head: true })
    .eq('company_id', companyId).is('deleted_at', null)
  const total = companyTotal ?? 0

  let query = supabase
    .from('vehicles')
    .select('id, plate, make, model, type, assigned_to, deadlines(id, kind, due_date, status)')
    .eq('company_id', companyId).is('deleted_at', null)
    .order('plate')

  if (!isAdmin) query = query.eq('assigned_to', user.id)

  const { data: vehiclesData } = await query
  const allVehicles = (vehiclesData ?? []) as Vehicle[]

  const { data: membersData } = await supabase.rpc('list_company_members', {
    p_company_id: companyId,
  })
  const members = (membersData ?? []) as Member[]
  const nameOf = (id: string | null) => {
    if (!id) return null
    const m = members.find((x) => x.user_id === id)
    return m ? m.full_name || m.email : null
  }

  const { data: expensesData } = await supabase
    .from('maintenance_records')
    .select('amount, performed_on, odometer, vehicle_id, vehicles!inner(company_id)')
    .eq('vehicles.company_id', companyId)

  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const monthExpenses = (expensesData ?? [])
    .filter((r: any) => new Date(r.performed_on) >= monthStart)
    .reduce((sum: number, r: any) => sum + Number(r.amount ?? 0), 0)

  const sinceFleet = new Date()
  sinceFleet.setMonth(sinceFleet.getMonth() - 12)
  const sinceFleetIso = sinceFleet.toISOString().slice(0, 10)
  const visibleIds = new Set(allVehicles.map((v) => v.id))
  const perVehicle = new Map<string, { min: number; max: number; spent: number }>()

  for (const r of (expensesData ?? []) as any[]) {
    if (!r.vehicle_id || !visibleIds.has(r.vehicle_id)) continue
    if ((r.performed_on ?? '') < sinceFleetIso) continue
    const cur = perVehicle.get(r.vehicle_id) ?? { min: 0, max: 0, spent: 0 }
    const odo = Number(r.odometer ?? 0)
    if (odo > 0) {
      cur.min = cur.min === 0 ? odo : Math.min(cur.min, odo)
      cur.max = Math.max(cur.max, odo)
    }
    cur.spent += Number(r.amount ?? 0)
    perVehicle.set(r.vehicle_id, cur)
  }

  let fleetKm = 0
  let fleetSpent = 0
  const ranked: { plate: string; cost: number }[] = []

  for (const v of allVehicles) {
    const s = perVehicle.get(v.id)
    if (!s) continue
    const km = s.max - s.min
    if (km < 100) continue
    fleetKm += km
    fleetSpent += s.spent
    ranked.push({ plate: v.plate, cost: s.spent / km })
  }

  const fleetCostPerKm = fleetKm > 0 ? fleetSpent / fleetKm : null
  ranked.sort((a, b) => b.cost - a.cost)

  const dueSoon = allVehicles.filter((v) => {
    const nd = nextDeadline(v)
    return nd ? daysUntil(nd.due_date) <= 30 : false
  }).length

  const expired = allVehicles.filter((v) => {
    const nd = nextDeadline(v)
    return nd ? daysUntil(nd.due_date) < 0 : false
  }).length

  const urgent = allVehicles
    .flatMap((v) => v.deadlines.filter((d) => d.status === 'attiva').map((d) => ({ ...d, vehicle: v })))
    .filter((d) => daysUntil(d.due_date) <= 7)
    .sort((a, b) => a.due_date.localeCompare(b.due_date))

  const term = q.trim().toLowerCase()

  const vehicles = allVehicles.filter((v) => {
    const matchesText =
      term === '' ||
      v.plate.toLowerCase().includes(term) ||
      (v.make ?? '').toLowerCase().includes(term) ||
      (v.model ?? '').toLowerCase().includes(term)

    if (!matchesText) return false

    const nd = nextDeadline(v)
    const days = nd ? daysUntil(nd.due_date) : null

    if (filter === 'scadute') return days !== null && days < 0
    if (filter === 'prossime') return days !== null && days >= 0 && days <= 30
    if (filter === 'senza') return days === null
    return true
  })

  return (
    <main className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="relative border-b border-[var(--header-border)]" style={{ background: "var(--header-bg)" }}>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-cyan-400/15 to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1px] bg-cyan-400/70 shadow-[0_0_8px_0px_rgba(34,211,238,0.35)]"
        />
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-4 sm:px-6">
          <div>
            <div className="flex items-center gap-2.5">
              <img src="/icon-192.png" alt="FlottaZero" width={40} height={40} className="rounded-xl" />
              <div>
                <p className="text-lg font-bold leading-tight tracking-tight text-[var(--header-text)]">FlottaZero</p>
                <p className="text-xs font-medium text-[var(--header-muted)]">{membership.companies?.name ?? t('Azienda', 'Company')}</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden items-center gap-4 sm:flex">
              {dueSoon > 0 && (
                <Link href="/dashboard?filter=prossime" className="rounded-full border border-orange-400/40 bg-orange-400/15 px-2.5 py-1 text-xs font-semibold text-orange-300">
                  {dueSoon} {t('in scadenza', 'due soon')}
                </Link>
              )}
              <Link href="/dashboard/expenses" className="rounded-full border border-[var(--header-border)] px-3 py-1.5 text-sm text-[var(--header-muted)] transition hover:border-cyan-400/60 hover:bg-cyan-400/10 hover:text-cyan-300">{t('Spese', 'Expenses')}</Link>
              <Link href="/dashboard/documents" className="rounded-full border border-[var(--header-border)] px-3 py-1.5 text-sm text-[var(--header-muted)] transition hover:border-cyan-400/60 hover:bg-cyan-400/10 hover:text-cyan-300">{t('Documenti', 'Documents')}</Link>
              <details className="relative">
                <summary className="menu-trigger flex cursor-pointer list-none items-center gap-1.5 rounded-lg border border-[var(--header-border)] px-2.5 py-2 text-sm text-[var(--header-text)] sm:px-3">
                  {logoUrl ? (
                    <img src={logoUrl} alt="" className="h-5 w-5 shrink-0 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-400/20 text-[10px] font-semibold text-cyan-400">
                      {(user.email ?? '?').charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="hidden max-w-[140px] truncate text-cyan-400 sm:inline">{user.email}</span>
                  <span aria-hidden className="text-[10px] opacity-70">▾</span>
                </summary>
                <div className="dropdown-panel absolute right-0 z-20 mt-2 w-60 overflow-hidden border border-[var(--border)] bg-[var(--menu-bg)]">
                  <div className="border-b border-[var(--border)] px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-cyan-500">
                      {(user.user_metadata?.full_name as string) || 'Account'}
                    </p>
                    <p className="truncate text-xs text-[var(--muted)]">{user.email}</p>
                  </div>
                  <div className="p-2">
                    <Link href="/dashboard/profile" className="menu-item block rounded px-3 py-2 text-sm">{t('Profilo', 'Profile')}</Link>
                    <Link href="/dashboard/plan" className="menu-item block rounded px-3 py-2 text-sm">{t('Piano e abbonamento', 'Plan and billing')}</Link>
                    {isAdmin && <Link href="/dashboard/team" className="menu-item block rounded px-3 py-2 text-sm">{t('Utenti', 'Users')}</Link>}
                    <Link href="/dashboard/expenses" className="menu-item block rounded px-3 py-2 text-sm">{t('Spese', 'Expenses')}</Link>
                    <Link href="/dashboard/documents" className="menu-item block rounded px-3 py-2 text-sm">{t('Documenti', 'Documents')}</Link>
                    {plan === 'pro' && <Link href="/dashboard/reports" className="menu-item block rounded px-3 py-2 text-sm">{t('Report', 'Reports')}</Link>}
                    {isAdmin && (
                      <>
                      <Link href="/dashboard/activity" className="menu-item block rounded px-3 py-2 text-sm">{t('Registro attività', 'Activity log')}</Link>
                      <Link href="/dashboard/errors" className="menu-item block rounded px-3 py-2 text-sm">{t('Errori', 'Errors')}</Link>
                      </>
                    )}
                  </div>
                  {memberships.length > 1 && (
<div className="border-t border-[var(--border)] p-2">
<p className="px-3 py-1 text-xs text-[var(--muted)]">{t('Cambia azienda', 'Switch company')}</p>
{memberships.filter((m) => m.company_id !== membership.company_id).map((m) => (
<form action={switchCompany} key={m.company_id}>
<input type="hidden" name="company_id" value={m.company_id} />
<button type="submit" className="menu-item block w-full rounded px-3 py-2 text-left text-sm">{m.companies?.name ?? t('Azienda', 'Company')}</button>
</form>
))}
</div>
)}
<div className="border-t border-[var(--border)] p-2">
                    <form action={signOut}>
                      <button type="submit" className="menu-exit w-full rounded px-3 py-2 text-left text-sm text-red-400">
                        Esci
                      </button>
                    </form>
                  </div>
                </div>
              </details>
            </div>
            <LangSwitch back="/dashboard" />
            <ThemeToggle />
            <details className="relative sm:hidden">
              <summary aria-label="Apri il menu" className="menu-trigger cursor-pointer list-none rounded-lg border border-neutral-300 px-3 py-1.5 text-sm text-neutral-700">
                Menu
              </summary>
              <div className="dropdown-panel absolute right-0 z-20 mt-2 w-48 border border-neutral-200 bg-white p-2">
                <Link href="/dashboard/plan" className="menu-item block rounded px-3 py-2 text-sm text-neutral-700">{t('Piano', 'Plan')}</Link>
                <Link href="/dashboard/expenses" className="menu-item block rounded px-3 py-2 text-sm text-neutral-700">{t('Spese', 'Expenses')}</Link>
                <Link href="/dashboard/documents" className="menu-item block rounded px-3 py-2 text-sm text-neutral-700">{t('Documenti', 'Documents')}</Link>
                {plan === 'pro' && <Link href="/dashboard/reports" className="menu-item block rounded px-3 py-2 text-sm text-neutral-700">{t('Report', 'Reports')}</Link>}
                {isAdmin && <Link href="/dashboard/team" className="menu-item block rounded px-3 py-2 text-sm text-neutral-700">{t('Utenti', 'Users')}</Link>}
                <Link href="/dashboard/profile" className="menu-item block truncate rounded px-3 py-2 text-sm text-neutral-700">{user.email}</Link>
              </div>
            </details>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-6 py-8">
        {onTrial && (
          <p className="mb-4 rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-200">
            {t('Prova del piano ', 'Trial of plan ')}{plan}: {trialDays > 0 ? t('ti restano ' + trialDays + ' giorni', trialDays + ' days left') : t('scade oggi', 'expires today')}.
            {' '}<Link href="/dashboard/plan" className="font-medium underline">{t("Attiva l'abbonamento", 'Activate the subscription')}</Link>
          </p>
        )}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-sm text-[var(--muted)]">{t('Mezzi', 'Vehicles')}</p>
            <p className="mt-1 text-2xl font-bold text-[var(--text)]">
              {total}
              {limit ? <span className="text-base font-normal text-[var(--muted)]"> / {limit}</span> : null}
            </p>
            {limit ? (
              <div className="mt-2 h-1.5 w-full rounded-full bg-neutral-200">
                <div
                  className={'h-1.5 rounded-full ' + (total >= limit ? 'bg-red-500' : 'bg-blue-600')}
                  style={{ width: Math.min(100, (total / limit) * 100) + '%' }}
                />
              </div>
            ) : null}
            <p className="mt-2 text-xs text-[var(--muted)]">
              {isAdmin ? t('Piano ', 'Plan ') + plan : t('totali azienda, piano ', 'company totals, plan ') + plan}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-sm text-[var(--muted)]">{t('Scadenze 30 gg', 'Deadlines 30d')}</p>
            <p className="mt-1 text-2xl font-bold text-orange-400">{dueSoon}</p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-sm text-[var(--muted)]">{t('Spese mese', 'Monthly spend')}</p>
            <p className="mt-1 text-2xl font-bold text-[var(--text)]">
              {monthExpenses.toFixed(2)} EUR
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-sm text-[var(--muted)]">{t('Costo per km', 'Cost per km')}</p>
            <p className="mt-1 text-2xl font-bold text-cyan-300">
              {fleetCostPerKm === null ? '-' : euro(fleetCostPerKm)}
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              {ranked.length === 0
                ? t('dati insufficienti', 'not enough data')
                : t('più cari: ', 'costliest: ') + ranked.slice(0, 3).map((r) => r.plate).join(', ')}
            </p>
          </div>
        </div>

        {urgent.length > 0 && (
          <details className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)]">
            <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-2.5 text-sm">
              <span className="font-medium text-orange-400">
                {urgent.length} {urgent.length === 1 ? t('scadenza', 'deadline') : t('scadenze', 'deadlines')} {t('entro 7 giorni', 'within 7 days')}
              </span>
              <span className="text-xs text-[var(--muted)]">{t('apri', 'open')}</span>
            </summary>
            <ul className="space-y-2 px-3 pb-3">
              {urgent.slice(0, 5).map((u) => {
                const d = daysUntil(u.due_date)
                return (
                  <li key={u.id} className="flex items-center gap-3 rounded-lg border border-[var(--border)] px-3 py-2">
                    <span className="flex-1 text-sm">
                      <span className="font-semibold">{u.vehicle.plate}</span>{' '}
                      <span className="capitalize">{u.kind}</span>{' '}
                      <span className="text-[var(--muted)]">
                        {d < 0 ? t('scaduta', 'overdue') : d === 0 ? t('oggi', 'today') : t('tra ' + d + ' gg', 'in ' + d + ' days')}
                      </span>
                    </span>
                    <form action={completeDeadline}>
                      <input type="hidden" name="id" value={u.id} />
                      <input type="hidden" name="vehicle_id" value={u.vehicle.id} />
                      <input type="hidden" name="back" value="/dashboard" />
                      <button
                        type="submit"
                        className="rounded border border-[var(--border)] px-2 py-1 text-xs hover:bg-[var(--surface)]"
                      >
                        Fatto
                      </button>
                    </form>
                  </li>
                )
              })}
            </ul>
          </details>
        )}
        <AutoFilterForm className="mt-8 flex flex-wrap items-center gap-3">
          <input
            name="q"
            type="search"
            defaultValue={q}
            placeholder={t('Cerca targa, marca o modello', 'Search plate, make or model')}
            className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-cyan-400"
          />
          <SelectMenu
            name="filter"
            autoSubmit
            defaultValue={filter}
            options={[
              { value: 'tutte', label: t('Tutte le scadenze', 'All deadlines') },
              { value: 'scadute', label: t('Solo scadute', 'Overdue only') },
              { value: 'prossime', label: t('Entro 30 giorni', 'Within 30 days') },
              { value: 'senza', label: t('Senza scadenze', 'Without deadlines') },
            ]}
          />
          
          <Link
            href="/dashboard/vehicles/new"
            className="rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-sm font-semibold text-neutral-950 hover:brightness-110"
          >
            Aggiungi veicolo
          </Link>
          <a href="/api/export?type=vehicles" className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm text-[var(--text)] hover:bg-[var(--surface)]">
            CSV mezzi
          </a>
          <a href="/api/export?type=expenses" className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm text-[var(--text)] hover:bg-[var(--surface)]">
            CSV spese
          </a>
        </AutoFilterForm>

        {limit !== null && total >= limit && (
          <p className="mt-4 rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-200">
            {t('Hai raggiunto il limite di ', 'You reached the limit of ')}{limit}{t(' mezzi del piano ', ' vehicles on the plan ')}{plan}.{' '}
            <Link href="/dashboard/plan" className="font-medium underline">{t('Cambia piano', 'Change plan')}</Link>
          </p>
        )}

        {expired > 0 && (
          <p className="mt-4 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">
            {expired} {expired === 1 ? t('mezzo ha', 'vehicle has') : t('mezzi hanno', 'vehicles have')} {t('scadenze superate.', 'overdue deadlines.')}
          </p>
        )}

        {vehicles.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 text-center">
            <p className="text-neutral-500">
              {allVehicles.length === 0
                ? isAdmin
                  ? t('Nessun mezzo inserito.', 'No vehicles added.')
                  : t('Nessun mezzo assegnato a te.', 'No vehicles assigned to you.')
                : t('Nessun mezzo corrisponde ai filtri.', 'No vehicle matches the filters.')}
            </p>
            {allVehicles.length === 0 && isAdmin && (
              <Link
                href="/dashboard/vehicles/new"
                className="mt-2 inline-block text-sm font-medium text-blue-600"
              >
                Inserisci il primo veicolo
              </Link>
            )}
          </div>
        ) : (
          <ul className="mt-4 space-y-2">
            {vehicles.map((v) => {
              const nd = nextDeadline(v)
              const days = nd ? daysUntil(nd.due_date) : null
              const assignee = nameOf(v.assigned_to)

              return (
                <li key={v.id}>
                  <Link
                    href={'/dashboard/vehicles/' + v.id}
                    className="flex items-center gap-4 vehicle-row rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4"
                  >
                    <span
                      className={'h-3 w-3 shrink-0 rounded-full ' + (days === null ? 'bg-neutral-300' : dotClass(days))}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold tracking-wide text-[var(--text)]">{v.plate}</p>
                      <p className="truncate text-sm text-[var(--muted)]">
                        {[v.make, v.model].filter(Boolean).join(' ') || t('Dati non inseriti', 'Details missing')}
                        {assignee ? ' - ' + assignee : ''}
                      </p>
                    </div>
                    <div className="text-right text-sm">
                      {nd ? (
                        <>
                          <p className="capitalize text-[var(--muted)]">{nd.kind}</p>
                          <p className="text-neutral-500">
                            {days! < 0 ? t('scaduta', 'overdue') : days === 0 ? t('oggi', 'today') : t('tra ' + days + ' gg', 'in ' + days + ' days')}
                          </p>
                        </>
                      ) : (
                        <p className="text-[var(--muted)]">{t('nessuna scadenza', 'no deadlines')}</p>
                      )}
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </main>
  )
}

