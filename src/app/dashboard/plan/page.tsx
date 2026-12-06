import Link from 'next/link'
import { requireCompany } from '@/utils/context'
import { createCheckout, changePlan, openPortal } from './actions'

const plans = [
  { id: 'privato', name: 'Privato', price: '9', limit: '3 mezzi', features: ['Scadenze e avvisi', 'Archivio documenti', 'Registro spese', '1 utente'] },
  { id: 'azienda', name: 'Azienda', price: '29', limit: '20 mezzi', features: ['Tutto del piano Privato', 'Utenti illimitati', 'Assegnazione mezzi', 'Filtri e ricerca', 'Export PDF delle spese'] },
  { id: 'pro', name: 'Pro', price: '59', limit: 'mezzi illimitati', features: ['Tutto del piano Azienda', 'Supporto prioritario', 'Formazione online', 'Report aggregati'] },
]

export default async function PlanPage() {
  const { supabase, user, membership } = await requireCompany()

  const { data } = await supabase
    .from('companies')
    .select('plan, created_by, stripe_customer_id, stripe_subscription_id, subscription_status, cancel_at_period_end, current_period_end')
    .eq('id', membership.company_id)
    .single()

  const current = (data?.plan as string) ?? 'privato'
  const isOwner = data?.created_by === user.id
  const canChange = Boolean(data?.stripe_subscription_id)

  return (
    <main className="min-h-screen bg-[var(--bg)] text-[var(--text)] p-6">
      <div className="mx-auto max-w-4xl">
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]">
          &larr; Torna alla dashboard
        </Link>

        <h1 className="mt-4 text-xl font-bold text-cyan-500">Piano</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {isOwner
            ? 'Il cambio è immediato. Il limite vale sui nuovi inserimenti.'
            : 'Solo il titolare dell’azienda può cambiare piano.'}
        </p>

        {data?.cancel_at_period_end && data?.current_period_end && (
          <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            Abbonamento disdetto: resta attivo fino al{' '}
            {new Date(data.current_period_end).toLocaleDateString('it-IT')}, poi torna al piano Privato.
          </p>
        )}

        {data?.stripe_customer_id && (
          <form action={openPortal} className="mt-4">
            <button
              type="submit"
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm text-[var(--text)] hover:bg-[var(--surface)]"
            >
              Gestisci abbonamento
            </button>
          </form>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {plans.map((p) => {
            const active = p.id === current
            return (
              <div
                key={p.id}
                className={'rounded-xl border border-t-2 border-t-cyan-400/70 p-5 ' + (active ? 'border-blue-600 bg-[var(--surface)] shadow' : 'border-[var(--border)] bg-[var(--surface)]')}
              >
                <p className="text-sm font-medium text-[var(--muted)]">{p.name}</p>
                <p className="mt-2 text-3xl font-bold text-[var(--text)]">
                  {p.price}
                  <span className="text-sm font-normal text-[var(--muted)]"> EUR/mese</span>
                </p>
                <p className="text-xs text-[var(--muted)]">{p.limit}</p>
                <ul className="mt-4 space-y-1 text-sm text-[var(--muted)]">
                  {p.features.map((f) => (
                    <li key={f}>+ {f}</li>
                  ))}
                </ul>
                <form action={canChange ? changePlan : createCheckout} className="mt-5">
                  <input type="hidden" name="plan" value={p.id} />
                  <button
                    type="submit"
                    disabled={active || !isOwner}
                    className={'w-full rounded-lg px-4 py-2 text-sm font-semibold transition duration-150 ' + (active ? 'border border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]' : 'bg-gradient-to-r from-cyan-400 to-blue-500 text-neutral-950 shadow-lg shadow-cyan-500/20 hover:brightness-110 active:scale-[0.98] disabled:opacity-50')}
                  >
                    {active ? 'Piano attuale' : 'Scegli ' + p.name}
                  </button>
                </form>
              </div>
            )
          })}
        </div>
      </div>
    </main>
  )
}
