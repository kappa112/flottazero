import Link from 'next/link'
import { sendReset } from './actions'

export default async function ForgotPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; sent?: string }>
}) {
  const { error, sent } = await searchParams

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-100 p-6">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow">
        <h1 className="text-2xl font-bold text-neutral-900">Password dimenticata</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Ti mandiamo un link per impostarne una nuova
        </p>

        {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {sent && (
          <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            Se l'indirizzo esiste, il link è in viaggio. Controlla anche lo spam.
          </p>
        )}

        <form action={sendReset} className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-neutral-700">Email</label>
            <input
              name="email"
              type="email"
              required
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-neutral-900 outline-none focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
          >
            Invia link
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-500">
          <Link href="/login" className="font-medium text-blue-600">
            Torna al login
          </Link>
        </p>
      </div>
    </main>
  )
}