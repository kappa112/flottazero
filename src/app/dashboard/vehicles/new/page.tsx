import Link from 'next/link'
import { requireCompany } from '@/utils/context'
import { createVehicle } from './actions'

const inputClass =
  'mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-neutral-900 outline-none focus:border-blue-500'

export default async function NewVehiclePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  await requireCompany()
  const { error } = await searchParams

  return (
    <main className="min-h-screen bg-neutral-100 p-6">
      <div className="mx-auto max-w-lg">
        <Link href="/dashboard" className="text-sm text-neutral-500">
          &larr; Torna alla dashboard
        </Link>

        <div className="mt-4 rounded-xl bg-white p-8 shadow">
          <h1 className="text-xl font-bold text-neutral-900">Nuovo veicolo</h1>

          {error && (
            <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>
          )}

          <form action={createVehicle} className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-neutral-700">Targa</label>
              <input name="plate" type="text" required className={inputClass} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-neutral-700">Marca</label>
                <input name="make" type="text" className={inputClass} />
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-700">Modello</label>
                <input name="model" type="text" className={inputClass} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-neutral-700">Anno</label>
                <input name="year" type="number" className={inputClass} />
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-700">Km</label>
                <input name="odometer" type="number" className={inputClass} />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-neutral-700">Tipo</label>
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
              className="w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
            >
              Salva veicolo
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
