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
    <main className="flex min-h-screen items-center justify-center bg-neutral-100 p-6">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow">
        <h1 className="text-2xl font-bold text-neutral-900">Crea account</h1>
        <p className="mt-1 text-sm text-neutral-500">Inizia a usare FlottaZero</p>

        <p className="mt-3 rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700">
          Piano scelto: {planLabels[plan]}
        </p>

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>
        )}

        <form action={signUp} className="mt-6 space-y-4">
          <input type="hidden" name="plan" value={plan} />
          <div>
            <label className="text-sm font-medium text-neutral-700">Nome</label>
            <input
              name="full_name"
              type="text"
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-neutral-900 outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-neutral-700">Email</label>
            <input
              name="email"
              type="email"
              required
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-neutral-900 outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-neutral-700">Password</label>
            <input
              name="password"
              type="password"
              required
              minLength={6}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-neutral-900 outline-none focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
          >
            Registrati
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-500">
          Hai già un account?{' '}
          <Link href="/login" className="font-medium text-blue-600">
            Accedi
          </Link>
        </p>
      </div>
    </main>
  )
}
