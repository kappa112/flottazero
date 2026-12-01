import Link from 'next/link'
import { signUp } from '../login/actions'

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; plan?: string }>
}) {
  const { error, plan: planParam } = await searchParams
  const plan = planParam && ['privato', 'azienda', 'pro'].includes(planParam) ? planParam : 'privato'
  const planLabels: Record<string, string> = {
    privato: 'Privato - fino a 3 mezzi',
    azienda: 'Azienda - fino a 20 mezzi',
    pro: 'Pro - mezzi illimitati',
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-[var(--text)] p-6">
      <div className="w-full max-w-sm rounded-xl bg-[var(--surface)] p-8 shadow">
        <h1 className="text-2xl font-bold text-[var(--text)]">Crea account</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">Inizia a usare FlottaZero</p>

        <p className="mt-3 rounded-lg bg-cyan-400/10 px-3 py-2 text-sm font-medium text-cyan-200">
          Piano scelto: {planLabels[plan]}
        </p>

        {error && (
          <p className="mt-4 rounded-lg bg-red-400/10 p-3 text-sm text-red-200">{error}</p>
        )}

        <form action={signUp} className="mt-6 space-y-4">
          <input type="hidden" name="plan" value={plan} />
          <div>
            <label className="text-sm font-medium text-[var(--muted)]">Nome</label>
            <input
              name="full_name"
              type="text"
              className="mt-1 w-full rounded-lg border border-[var(--border)] px-3 py-2 text-[var(--text)] outline-none focus:border-blue-500"
            />
          </div>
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
              minLength={6}
              className="mt-1 w-full rounded-lg border border-[var(--border)] px-3 py-2 text-[var(--text)] outline-none focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 font-semibold text-neutral-950 hover:brightness-110"
          >
            Registrati
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          Hai già un account?{' '}
          <Link href="/login" className="font-medium text-blue-600">
            Accedi
          </Link>
        </p>
      </div>
    </main>
  )
}
