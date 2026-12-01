import { updatePassword } from './actions'

export default async function ResetPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--bg)] p-6 text-[var(--text)]">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-80 w-[600px] -translate-x-1/2 rounded-full bg-cyan-500/20 blur-[120px]" />

      <div className="relative w-full max-w-sm">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-2xl shadow-black/20">
          <h1 className="text-xl font-bold">Nuova password</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">Scegli una password diversa dalle precedenti</p>

          {error && (
            <p className="mt-4 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">{error}</p>
          )}

          <form action={updatePassword} className="mt-6 space-y-4">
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
            <div>
              <label className="text-sm font-medium">Ripeti password</label>
              <input
                name="confirm"
                type="password"
                required
                minLength={6}
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-cyan-400"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2.5 font-semibold text-neutral-950 shadow-lg shadow-cyan-500/20 hover:brightness-110"
            >
              Salva password
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}