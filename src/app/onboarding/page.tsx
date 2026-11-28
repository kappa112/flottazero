import { createCompany } from './actions'

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-100 p-6">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow">
        <h1 className="text-2xl font-bold text-neutral-900">La tua azienda</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Serve un nome per iniziare a gestire i mezzi
        </p>

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>
        )}

        <form action={createCompany} className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-neutral-700">Nome azienda</label>
            <input
              name="name"
              type="text"
              required
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-neutral-900 outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-neutral-700">
              Partita IVA (facoltativa)
            </label>
            <input
              name="vat"
              type="text"
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-neutral-900 outline-none focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
          >
            Crea azienda
          </button>
        </form>
      </div>
    </main>
  )
}
