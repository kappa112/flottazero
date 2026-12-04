import Link from 'next/link'
import { signUp } from '../login/actions'

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; plan?: string; next?: string; email?: string }>
}) {
  const { error, plan: planParam, next, email } = await searchParams
  const plan = planParam && ['privato', 'azienda', 'pro'].includes(planParam) ? planParam : 'privato'
  const planLabels: Record<string, string> = {
    privato: 'Privato - fino a 3 mezzi',
    azienda: 'Azienda - fino a 20 mezzi',
    pro: 'Pro - mezzi illimitati',
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--bg)] p-6 text-[var(--text)]">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-80 w-[600px] -translate-x-1/2 rounded-full bg-cyan-500/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-64 w-64 rounded-full bg-blue-600/20 blur-[100px]" />

      <div className="relative w-full max-w-sm">
        <Link href="/" className="mb-6 flex items-center justify-center gap-2.5">
          <img src="/icon-192.png" alt="" width={40} height={40} className="rounded-xl" />
          <span className="text-lg font-bold tracking-tight">FlottaZero</span>
        </Link>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-2xl shadow-black/20">
          <h1 className="text-xl font-bold">Crea account</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">Inizia a usare FlottaZero</p>

          {!(next ?? '').startsWith('/invito/') && (
            <p className="mt-3 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 text-sm font-medium text-cyan-500">
              Piano scelto: {planLabels[plan]}
            </p>
          )}

          {error && (
            <p className="mt-4 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">
              {error}
            </p>
          )}

          <form action={signUp} className="mt-6 space-y-4">
            <input type="hidden" name="plan" value={plan} />
            <input type="hidden" name="next" value={next ?? ''} />
            <div>
              <label className="text-sm font-medium">Nome</label>
              <input
                name="full_name"
                type="text"
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Email</label>
              <input
                name="email"
                type="email"
                required
                defaultValue={email ?? ''}
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Password</label>
              <input
                name="password"
                type="password"
                required
                minLength={6}
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-cyan-400"
              />
            </div>
                        <label className="flex items-start gap-2 text-xs text-[var(--muted)]">
              <input type="checkbox" name="privacy" required className="mt-0.5 accent-cyan-500" />
              <span>
                Accetto l&apos;<Link href="/privacy" target="_blank" className="text-cyan-500">informativa privacy</Link> e i{' '}
                <Link href="/termini" target="_blank" className="text-cyan-500">termini di servizio</Link>
              </span>
            </label>            <button
              type="submit"
              className="w-full rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2.5 font-semibold text-neutral-950 shadow-lg shadow-cyan-500/20 hover:brightness-110"
            >
              Registrati
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          Hai già un account?{' '}
          <Link href="/login" className="font-medium text-cyan-500">
            Accedi
          </Link>
        </p>
      </div>
    </main>
  )
}