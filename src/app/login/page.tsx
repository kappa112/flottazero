import Link from 'next/link'
import { signIn } from './actions'
import { getLocale, pick } from '@/utils/i18n'
import LangSwitch from '@/components/lang-switch'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>
}) {
  const { error, next } = await searchParams
  const locale = await getLocale()

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--bg)] p-6 text-[var(--text)]">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-80 w-[600px] -translate-x-1/2 rounded-full bg-cyan-500/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-64 w-64 rounded-full bg-blue-600/20 blur-[100px]" />

      <div className="absolute right-6 top-6">
        <LangSwitch back="/login" />
      </div>

      <div className="relative w-full max-w-sm">
        <Link href="/" className="mb-6 flex items-center justify-center gap-2.5">
          <img src="/icon-192.png" alt="" width={40} height={40} className="rounded-xl" />
          <span className="text-lg font-bold tracking-tight">FlottaZero</span>
        </Link>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-2xl shadow-black/20">
          <h1 className="text-xl font-bold">{pick(locale, 'Bentornato', 'Welcome back')}</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {pick(locale, 'Accedi al tuo parco mezzi', 'Sign in to your fleet')}
          </p>

          {error && (
            <p className="mt-4 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">
              {error}
            </p>
          )}

          <form action={signIn} className="mt-6 space-y-4">
            <input type="hidden" name="next" value={next ?? ''} />
            <div>
              <label className="text-sm font-medium">Email</label>
              <input
                name="email"
                type="email"
                required
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Password</label>
              <input
                name="password"
                type="password"
                required
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-cyan-400"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2.5 font-semibold text-neutral-950 shadow-lg shadow-cyan-500/20 hover:brightness-110"
            >
              {pick(locale, 'Accedi', 'Sign in')}
            </button>
          </form>

          <p className="mt-5 text-center text-sm">
            <Link href="/password-dimenticata" className="text-[var(--muted)] hover:text-[var(--text)]">
              {pick(locale, 'Password dimenticata?', 'Forgot your password?')}
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          {pick(locale, 'Non hai un account?', 'No account yet?')}{' '}
          <Link href="/signup" className="font-medium text-cyan-500">
            {pick(locale, 'Registrati', 'Sign up')}
          </Link>
        </p>
      </div>
    </main>
  )
}