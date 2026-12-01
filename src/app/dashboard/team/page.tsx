import Link from 'next/link'
import { requireCompany } from '@/utils/context'
import { addMember, removeMember } from './actions'

type Member = { user_id: string; full_name: string | null; email: string | null; role: string }

export default async function TeamPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  const { supabase, user, membership } = await requireCompany()

  const { data } = await supabase.rpc('list_company_members', {
    p_company_id: membership.company_id,
  })

  const members = (data ?? []) as Member[]
  const isAdmin = membership.role === 'admin'

  return (
    <main className="min-h-screen bg-[var(--bg)] p-6 text-[var(--text)]">
      <div className="mx-auto max-w-2xl">
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]">
          &larr; Torna alla dashboard
        </Link>

        <div className="mt-4 rounded-2xl border-t-2 border-t-cyan-400/70 border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex items-baseline justify-between gap-4">
            <h1 className="text-xl font-bold text-cyan-500">Utenti dell&apos;azienda</h1>
            <span className="text-xs text-[var(--muted)]">{members.length}</span>
          </div>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Le persone aggiunte possono aggiornare i mezzi loro assegnati.
          </p>

          {error && (
            <p className="mt-4 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">
              {error}
            </p>
          )}

          <ul className="mt-5 divide-y divide-[var(--border)]">
            {members.map((m) => {
              const label = m.full_name || m.email || 'Utente'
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
                    {m.role === 'admin' ? 'Titolare' : 'Dipendente'}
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

          {isAdmin && (
            <form action={addMember} className="mt-6 border-t border-[var(--border)] pt-5">
              <label className="text-sm font-medium">Aggiungi una persona</label>
              <div className="mt-2 flex gap-2">
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="email della persona"
                  className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-sm font-semibold text-neutral-950 hover:brightness-110"
                >
                  Aggiungi
                </button>
              </div>
              <p className="mt-2 text-xs text-[var(--muted)]">
                La persona deve avere già un account FlottaZero con quella email.
              </p>
            </form>
          )}
        </div>
      </div>
    </main>
  )
}