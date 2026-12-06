import Link from 'next/link'
import { requireCompany } from '@/utils/context'
import { getLocale, pick } from '@/utils/i18n'
import { createCheckout, changePlan, openPortal } from './actions'

export default async function PlanPage() {
  const { supabase, user, membership } = await requireCompany()
  const locale = await getLocale()
  const t = (it: string, en: string) => pick(locale, it, en)

  const plans = [
    {
      id: 'privato',
      name: t('Privato', 'Personal'),
      price: '9,99',
      limit: t('3 mezzi', '3 vehicles'),
      features: [t('Scadenze e avvisi', 'Deadlines and reminders'), t('Archivio documenti', 'Document archive'), t('Registro spese', 'Expense log'), t('1 utente', '1 user')],
    },
    {
      id: 'azienda',
      name: t('Azienda', 'Business'),
      price: '29,99',
      limit: t('20 mezzi', '20 vehicles'),
      features: [t('Tutto del piano Privato', 'Everything in Personal'), t('Utenti illimitati', 'Unlimited users'), t('Assegnazione mezzi', 'Vehicle assignment'), t('Filtri e ricerca', 'Filters and search'), t('Export PDF delle spese', 'PDF expense export')],
    },
    {
      id: 'pro',
      name: 'Pro',
      price: '59,99',
      limit: t('mezzi illimitati', 'unlimited vehicles'),
      features: [t('Tutto del piano Azienda', 'Everything in Business'), t('Supporto prioritario', 'Priority support'), t('Formazione online', 'Online training'), t('Report aggregati', 'Aggregated reports')],
    },
  ]

  const { data } = await supabase
    .from('companies')
    .select('plan, created_by, stripe_customer_id, stripe_subscription_id, subscription_status, cancel_at_period_end, current_period_end')
    .eq('id', membership.company_id)
    .single()

  const current = (data?.plan as string) ?? 'privato'
  const isOwner = data?.created_by === user.id
  const canChange = Boolean(data?.stripe_subscription_id)

  return (
    <main className="min-h-screen bg-[var(--bg)] p-6 text-[var(--text)]">
      <div className="mx-auto max-w-4xl">
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]">
          &larr; {t('Torna alla dashboard', 'Back to dashboard')}
        </Link>

        <h1 className="mt-4 text-xl font-bold text-cyan-500">{t('Piano', 'Plan')}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {isOwner
            ? t('Il cambio è immediato. Il limite vale sui nuovi inserimenti.', 'The change is immediate. The limit applies to new entries.')
            : t('Solo il titolare dell’azienda può cambiare piano.', 'Only the company owner can change plan.')}
        </p>

        {data?.cancel_at_period_end && data?.current_period_end && (
          <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            {t('Abbonamento disdetto: resta attivo fino al', 'Subscription cancelled: it stays active until')}{' '}
            {new Date(data.current_period_end).toLocaleDateString(locale === 'en' ? 'en-GB' : 'it-IT')}
            {t(', poi torna al piano Privato.', ', then it goes back to the Personal plan.')}
          </p>
        )}

        {data?.stripe_customer_id && (
          <form action={openPortal} className="mt-4">
            <button
              type="submit"
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm text-[var(--text)] hover:bg-[var(--surface)] sm:w-auto"
            >
              {t('Gestisci abbonamento', 'Manage subscription')}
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
                  <span className="text-sm font-normal text-[var(--muted)]"> EUR/{t('mese', 'month')}</span>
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
                    {active ? t('Piano attuale', 'Current plan') : t('Scegli ', 'Choose ') + p.name}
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