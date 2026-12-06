import Link from 'next/link'
import { headers } from 'next/headers'
import { requireCompany } from '@/utils/context'
import { inviteMember, removeMember, revokeInvite } from './actions'
import { getLocale, pick } from '@/utils/i18n'

type Member = { user_id: string; full_name: string | null; email: string | null; role: string }

export default async function TeamPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>
}) {
  const { error, ok } = await searchParams
  const { supabase, user, membership } = await requireCompany()
  const locale = await getLocale()
  const t = (it: string, en: string) => pick(locale, it, en)

  const { data } = await supabase.rpc('list_company_members', {
    p_company_id: membership.company_id,
  })

  const members = (data ?? []) as Member[]
  const isAdmin = membership.role === 'admin'

  const h = await headers()
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://' + (h.get('host') ?? 'localhost:3000')

  const { data: inviteRows } = await supabase
    .from('company_invites')
    .select('id, email, token')
    .eq('company_id', membership.company_id)
    .is('accepted_at', null)
    .order('created_at', { ascending: false })
  const invites = (inviteRows ?? []) as { id: string; email: string; token: string }[]
  return (
    <main className="min-h-screen bg-[var(--bg)] p-6 text-[var(--text)]">
      <div className="mx-auto max-w-2xl">
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]">
          &larr; {t('Torna alla dashboard', 'Back to dashboard')}
        </Link>

        <div className="mt-4 rounded-2xl border-t-2 border-t-cyan-400/70 border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex items-baseline justify-between gap-4">
            <h1 className="text-xl font-bold text-cyan-500">{t("Utenti dell'azienda", 'Company users')}</h1>
            <span className="text-xs text-[var(--muted)]">{members.length}</span>
          </div>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {t('Le persone aggiunte possono aggiornare i mezzi loro assegnati.', 'The people you add can update the vehicles assigned to them.')}
          </p>

          {error && (
            <p className="mt-4 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">
              {error}
            </p>
          )}

          {ok && (
            <p className="mt-4 rounded-lg border border-green-400/30 bg-green-400/10 p-3 text-sm text-green-200">
              {ok}
            </p>
          )}

          <ul className="mt-5 divide-y divide-[var(--border)]">
            {members.map((m) => {
              const label = m.full_name || m.email || t('Utente', 'User')
              return (
                <li key={m.user_id} className="flex items-center gap-3 py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg)] text-sm font-semibold text-cyan-500">
                    {label.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{label}</p>
                    <p className="truncate text-xs text-[var(--muted)]">{m.email}</p>
                  </div>
                  <span
                    className={
                      'shrink-0 rounded-full border px-2.5 py-0.5 text-xs capitalize ' +
                      (m.role === 'admin'
                        ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-400'
                        : 'border-[var(--border)] text-[var(--muted)]')
                    }
                  >
                    {m.role === 'admin' ? t('Titolare', 'Owner') : t('Dipendente', 'Driver')}
                  </span>
                  {isAdmin && m.user_id !== user.id && (
                    <form action={removeMember}>
                      <input type="hidden" name="user_id" value={m.user_id} />
                      <button
                        type="submit"
                        className="rounded-lg border border-red-400/30 px-2.5 py-1 text-xs text-red-400 hover:bg-red-400/10"
                      >
                        Rimuovi
                      </button>
                    </form>
                  )}
                </li>
              )
            })}
          </ul>
          {isAdmin && invites.length > 0 && (
            <div className="mt-6 border-t border-[var(--border)] pt-5">
              <p className="text-sm font-medium">{t('Inviti in attesa', 'Pending invites')}</p>
              <ul className="mt-2 space-y-2">
                {invites.map((i) => (
                  <li key={i.id} className="flex items-center gap-3 rounded-lg border border-dashed border-[var(--border)] px-3 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm">{i.email}</p>
                      <p className="truncate text-xs text-[var(--muted)]">{origin + '/invito/' + i.token}</p>
                    </div>
                    <form action={revokeInvite}>
                      <input type="hidden" name="id" value={i.id} />
                      <button type="submit" className="rounded-lg border border-red-400/30 px-2.5 py-1 text-xs text-red-400">
                        Annulla
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {isAdmin && (
            <form action={inviteMember} className="mt-6 border-t border-[var(--border)] pt-5">
              <label className="text-sm font-medium">{t('Aggiungi una persona', 'Add a person')}</label>
              <div className="mt-2 flex gap-2">
                <input
                  name="email"
                  type="email"
                  required
                  placeholder={t('email della persona', 'person email')}
                  className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-cyan-400"
                />
                <select
                  name="role"
                  defaultValue="member"
                  className="shrink-0 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-2 text-sm text-[var(--text)] outline-none focus:border-cyan-400"
                >
                  <option value="member">{t('Dipendente', 'Driver')}</option>
                  <option value="admin">{t('Titolare', 'Owner')}</option>
                </select>
                <button
                  type="submit"
                  className="shrink-0 rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-sm font-semibold text-neutral-950 hover:brightness-110"
                >
                  Invita
                </button>
              </div>
              <p className="mt-2 text-xs text-[var(--muted)]">
                {t('Se la persona ha già un account viene aggiunta subito, altrimenti riceve un invito via email.', 'If the person already has an account they are added immediately, otherwise they receive an email invite.')}
              </p>
            </form>
          )}
        </div>
      </div>
    </main>
  )
}
