import Link from 'next/link'
import { requireCompany } from '@/utils/context'
import { createVehicle } from './actions'
import { getLocale, pick } from '@/utils/i18n'

const inputClass =
  'mt-1 w-full rounded-lg border border-[var(--border)] px-3 py-2 text-[var(--text)] outline-none focus:border-blue-500'

export default async function NewVehiclePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  await requireCompany()
  const locale = await getLocale()
  const t = (it: string, en: string) => pick(locale, it, en)
  const { error } = await searchParams

  return (
    <main className="min-h-screen bg-[var(--bg)] text-[var(--text)] p-6">
      <div className="mx-auto max-w-lg">
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]">
          &larr; {t('Torna alla dashboard', 'Back to dashboard')}
        </Link>

        <div className="mt-4 rounded-xl bg-[var(--surface)] p-8 shadow">
          <h1 className="text-xl font-bold text-[var(--text)]">{t('Nuovo veicolo', 'New vehicle')}</h1>

          {error && (
            <p className="mt-4 rounded-lg bg-red-400/10 p-3 text-sm text-red-200">{error}</p>
          )}

          <form action={createVehicle} className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-[var(--muted)]">{t('Targa', 'Plate')}</label>
              <input name="plate" type="text" required className={inputClass} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-[var(--muted)]">{t('Marca', 'Make')}</label>
                <input name="make" type="text" className={inputClass} />
              </div>
              <div>
                <label className="text-sm font-medium text-[var(--muted)]">{t('Modello', 'Model')}</label>
                <input name="model" type="text" className={inputClass} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-[var(--muted)]">{t('Anno', 'Year')}</label>
                <input name="year" type="number" className={inputClass} />
              </div>
              <div>
                <label className="text-sm font-medium text-[var(--muted)]">{t('Km', 'Mileage')}</label>
                <input name="odometer" type="number" className={inputClass} />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-[var(--muted)]">{t('Tipo', 'Type')}</label>
              <select name="type" defaultValue="auto" className={inputClass}>
                <option value="auto">{t('Auto', 'Car')}</option>
                <option value="furgone">{t('Furgone', 'Van')}</option>
                <option value="camion">{t('Camion', 'Truck')}</option>
                <option value="motrice">{t('Motrice', 'Tractor unit')}</option>
                <option value="trattore">{t('Trattore', 'Agricultural tractor')}</option>
                <option value="rimorchio">{t('Rimorchio', 'Trailer')}</option>
                <option value="moto">{t('Moto', 'Motorbike')}</option>
                <option value="altro">{t('Altro', 'Other')}</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 font-semibold text-neutral-950 hover:brightness-110"
            >
              {t('Salva veicolo', 'Save vehicle')}
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
