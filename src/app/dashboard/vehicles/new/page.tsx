import Link from 'next/link'
import { requireCompany } from '@/utils/context'
import { createVehicle } from './actions'

const inputClass =
  'mt-1 w-full rounded-lg border border-[var(--border)] px-3 py-2 text-[var(--text)] outline-none focus:border-blue-500'

export default async function NewVehiclePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  await requireCompany()
  const { error } = await searchParams

  return (
    <main className="min-h-screen bg-[var(--bg)] text-[var(--text)] p-6">
      <div className="mx-auto max-w-lg">
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]">
          &larr; Torna alla dashboard
        </Link>

        <div className="mt-4 rounded-xl bg-[var(--surface)] p-8 shadow">
          <h1 className="text-xl font-bold text-[var(--text)]">Nuovo veicolo</h1>

          {error && (
            <p className="mt-4 rounded-lg bg-red-400/10 p-3 text-sm text-red-200">{error}</p>
          )}

          <form action={createVehicle} className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-[var(--muted)]">Targa</label>
              <input name="plate" type="text" required className={inputClass} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-[var(--muted)]">Marca</label>
                <input name="make" type="text" className={inputClass} />
              </div>
              <div>
                <label className="text-sm font-medium text-[var(--muted)]">Modello</label>
                <input name="model" type="text" className={inputClass} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-[var(--muted)]">Anno</label>
                <input name="year" type="number" className={inputClass} />
              </div>
              <div>
                <label className="text-sm font-medium text-[var(--muted)]">Km</label>
                <input name="odometer" type="number" className={inputClass} />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-[var(--muted)]">Tipo</label>
              <select name="type" defaultValue="auto" className={inputClass}>
                <option value="auto">Auto</option>
                <option value="furgone">Furgone</option>
                <option value="camion">Camion</option>
                <option value="motrice">Motrice</option>
                <option value="trattore">Trattore</option>
                <option value="rimorchio">Rimorchio</option>
                <option value="moto">Moto</option>
                <option value="altro">Altro</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 font-semibold text-neutral-950 hover:brightness-110"
            >
              Salva veicolo
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
