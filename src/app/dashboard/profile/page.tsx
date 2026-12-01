import Link from 'next/link'
import { requireUser } from '@/utils/context'
import { updateProfile, changePassword } from './actions'

const inputClass =
  'mt-1 w-full rounded-lg border border-white/15 px-3 py-2 text-white outline-none focus:border-blue-500'

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>
}) {
  const { error, ok } = await searchParams
  const { supabase, user } = await requireUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .maybeSingle()

  return (
    <main className="min-h-screen bg-[#12161c] text-neutral-100 p-6">
      <div className="mx-auto max-w-lg">
        <Link href="/dashboard" className="text-sm text-neutral-400">
          &larr; Torna alla dashboard
        </Link>

        <div className="mt-4 rounded-xl bg-white/[0.06] p-8 shadow">
          <h1 className="text-xl font-bold text-white">Il tuo profilo</h1>
          <p className="mt-1 text-sm text-neutral-400">{user.email}</p>

          {error && (
            <p className="mt-4 rounded-lg bg-red-400/10 p-3 text-sm text-red-200">{error}</p>
          )}
          {ok && (
            <p className="mt-4 rounded-lg bg-green-400/10 p-3 text-sm text-green-200">{ok}</p>
          )}

          <form action={updateProfile} className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-neutral-300">Nome</label>
              <input
                name="full_name"
                type="text"
                defaultValue={profile?.full_name ?? ''}
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 font-semibold text-neutral-950 hover:brightness-110"
            >
              Salva nome
            </button>
          </form>

          <form action={changePassword} className="mt-8 space-y-4 border-t border-white/10 pt-6">
            <div>
              <label className="text-sm font-medium text-neutral-300">Nuova password</label>
              <input
                name="password"
                type="password"
                required
                minLength={6}
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg border border-white/15 px-4 py-2 font-medium text-neutral-200 hover:bg-white/[0.06]"
            >
              Cambia password
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
