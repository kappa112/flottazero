import Link from 'next/link'
import { signIn } from './actions'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-[var(--text)] p-6">
      <div className="w-full max-w-sm rounded-xl bg-[var(--surface)] p-8 shadow">
        <h1 className="text-2xl font-bold text-[var(--text)]">FlottaZero</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">Accedi al tuo parco mezzi</p>

        {error && (
          <p className="mt-4 rounded-lg bg-red-400/10 p-3 text-sm text-red-200">{error}</p>
        )}

        <form action={signIn} className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-[var(--muted)]">Email</label>
            <input
              name="email"
              type="email"
              required
              className="mt-1 w-full rounded-lg border border-[var(--border)] px-3 py-2 text-[var(--text)] outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-[var(--muted)]">Password</label>
            <input
              name="password"
              type="password"
              required
              className="mt-1 w-full rounded-lg border border-[var(--border)] px-3 py-2 text-[var(--text)] outline-none focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 font-semibold text-neutral-950 hover:brightness-110"
          >
            Accedi
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          <Link href="/password-dimenticata" className="font-medium text-blue-600">
            Password dimenticata?
          </Link>
        </p>

        <p className="mt-4 text-center text-sm text-[var(--muted)]">
          Non hai un account?{' '}
          <Link href="/signup" className="font-medium text-blue-600">
            Registrati
          </Link>
        </p>
      </div>
    </main>
  )
}
