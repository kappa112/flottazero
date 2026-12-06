import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createCompany } from './actions'
import { requireUser } from '@/utils/context'
import { getLocale, pick } from '@/utils/i18n'
import LangSwitch from '@/components/lang-switch'

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  const locale = await getLocale()

  const { supabase, user } = await requireUser()
  const { data: pending } = await supabase
    .from('company_invites')
    .select('token')
    .ilike('email', user.email ?? '')
    .is('accepted_at', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (pending?.token) redirect('/invito/' + pending.token)

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] p-6 text-[var(--text)]">
      <div className="w-full max-w-sm rounded-xl bg-[var(--surface)] p-8 shadow">
        <div className="mb-3 flex justify-end">
          <LangSwitch back="/onboarding" />
        </div>

        <h1 className="text-2xl font-bold text-[var(--text)]">{pick(locale, 'La tua azienda', 'Your company')}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {pick(locale, 'Serve un nome per iniziare a gestire i mezzi', 'A name is needed to start managing vehicles')}
        </p>

        {error && <p className="mt-4 rounded-lg bg-red-400/10 p-3 text-sm text-red-200">{error}</p>}

        <form action={createCompany} className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-[var(--muted)]">
              {pick(locale, 'Nome azienda', 'Company name')}
            </label>
            <input
              name="name"
              type="text"
              required
              className="mt-1 w-full rounded-lg border border-[var(--border)] px-3 py-2 text-[var(--text)] outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-[var(--muted)]">
              {pick(locale, 'Partita IVA (facoltativa)', 'VAT number (optional)')}
            </label>
            <input
              name="vat"
              type="text"
              className="mt-1 w-full rounded-lg border border-[var(--border)] px-3 py-2 text-[var(--text)] outline-none focus:border-blue-500"
            />
          </div>
          <label className="flex items-start gap-2 text-xs text-[var(--muted)]">
            <input type="checkbox" name="dpa" required className="mt-0.5 accent-cyan-500" />
            <span>
              {pick(locale, 'Accetto la', 'I accept the')}{' '}
              <Link href="/dpa" target="_blank" className="text-cyan-500">
                {pick(locale, 'nomina a responsabile del trattamento', 'data processing agreement')}
              </Link>{' '}
              {pick(locale, 'e l', 'and the')}
              &apos;
              <Link href="/privacy" target="_blank" className="text-cyan-500">
                {pick(locale, 'informativa privacy', 'privacy policy')}
              </Link>
            </span>
          </label>
          <button
            type="submit"
            className="w-full rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 font-semibold text-neutral-950 hover:brightness-110"
          >
            {pick(locale, 'Crea azienda', 'Create company')}
          </button>
        </form>
      </div>
    </main>
  )
}