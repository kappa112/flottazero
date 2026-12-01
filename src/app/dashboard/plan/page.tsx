import Link from 'next/link'
import { requireCompany } from '@/utils/context'
import { createCheckout, changePlan, openPortal } from './actions'

const plans = [
  { id: 'privato', name: 'Privato', price: '9', limit: '3 mezzi', features: ['Scadenze e avvisi', 'Archivio documenti', 'Registro spese', '1 utente'] },
  { id: 'azienda', name: 'Azienda', price: '29', limit: '20 mezzi', features: ['Tutto del piano Privato', 'Utenti illimitati', 'Assegnazione mezzi', 'Filtri e ricerca'] },
  { id: 'pro', name: 'Pro', price: '59', limit: 'mezzi illimitati', features: ['Tutto del piano Azienda', 'Supporto prioritario', 'Formazione online', 'Export dati'] },
]

export default async function PlanPage() {
  const { supabase, user, membership } = await requireCompany()

  const { data } = await supabase
    .from('companies')
    .select('plan, created_by, stripe_customer_id, subscription_status, cancel_at_period_end, current_period_end')
    .eq('id', membership.company_id)
    .single()

  const current = (data?.plan as string) ?? 'privato'
  const isOwner = data?.created_by === user.id
  const subscribed = data?.subscription_status === 'active' || data?.subscription_status === 'trialing'

  return (
    <main className="min-h-screen bg-neutral-100 p-6">
      <div className="mx-auto max-w-4xl">
        <Link href="/dashboard" className="text-sm text-neutral-500">
          &larr; Torna alla dashboard
        </Link>

        <h1 className="mt-4 text-xl font-bold text-neutral-900">Piano</h1>
        <p className="mt-1 text-sm text-neutral-500">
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
              className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm text-neutral-800 hover:bg-neutral-50"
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
                className={'rounded-xl border p-5 ' + (active ? 'border-blue-600 bg-white shadow' : 'border-neutral-200 bg-white')}
              >
                <p className="text-sm font-medium text-neutral-500">{p.name}</p>
                <p className="mt-2 text-3xl font-bold text-neutral-900">
                  {p.price}
                  <span className="text-sm font-normal text-neutral-400"> EUR/mese</span>
                </p>
                <p className="text-xs text-neutral-500">{p.limit}</p>
                <ul className="mt-4 space-y-1 text-sm text-neutral-700">
                  {p.features.map((f) => (
                    <li key={f}>+ {f}</li>
                  ))}
                </ul>
                <form action={subscribed ? changePlan : createCheckout} className="mt-5">
                  <input type="hidden" name="plan" value={p.id} />
                  <button
                    type="submit"
                    disabled={active || !isOwner}
                    className={'w-full rounded-lg px-4 py-2 text-sm font-semibold ' + (active ? 'bg-neutral-200 text-neutral-500' : 'bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50')}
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