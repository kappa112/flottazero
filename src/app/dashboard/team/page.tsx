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
    <main className="min-h-screen bg-neutral-100 p-6">
      <div className="mx-auto max-w-2xl">
        <Link href="/dashboard" className="text-sm text-neutral-500">
          &larr; Torna alla dashboard
        </Link>

        <div className="mt-4 rounded-xl bg-white p-8 shadow">
          <h1 className="text-xl font-bold text-neutral-900">Utenti dell&apos;azienda</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Le persone aggiunte possono aggiornare i mezzi loro assegnati.
          </p>

          {error && (
            <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>
          )}

          <ul className="mt-6 divide-y divide-neutral-100">
            {members.map((m) => (
              <li key={m.user_id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-neutral-900">
                    {m.full_name || m.email}
                  </p>
                  <p className="truncate text-xs text-neutral-500">{m.email}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs capitalize text-neutral-600">
                    {m.role}
                  </span>
                  {isAdmin && m.user_id !== user.id && (
                    <form action={removeMember}>
                      <input type="hidden" name="user_id" value={m.user_id} />
                      <button type="submit" className="text-xs text-neutral-500 hover:text-red-600">
                        Rimuovi
                      </button>
                    </form>
                  )}
                </div>
              </li>
            ))}
          </ul>

          {isAdmin && (
            <form action={addMember} className="mt-6 flex gap-3 border-t border-neutral-200 pt-6">
              <input
                name="email"
                type="email"
                required
                placeholder="email della persona"
                className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Aggiungi
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  )
}
