import Link from 'next/link'
import { signIn } from './actions'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-100 p-6">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow">
        <h1 className="text-2xl font-bold text-neutral-900">FlottaZero</h1>
        <p className="mt-1 text-sm text-neutral-500">Accedi al tuo parco mezzi</p>

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>
        )}

        <form action={signIn} className="mt-6 space-y-4">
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
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-neutral-900 outline-none focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
          >
            Accedi
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-500">
          <Link href="/password-dimenticata" className="font-medium text-blue-600">
            Password dimenticata?
          </Link>
        </p>

        <p className="mt-4 text-center text-sm text-neutral-500">
          Non hai un account?{' '}
          <Link href="/signup" className="font-medium text-blue-600">
            Registrati
          </Link>
        </p>
      </div>
    </main>
  )
}
