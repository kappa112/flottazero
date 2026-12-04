import Link from 'next/link'
import { requireCompany } from '@/utils/context'
import { updateProfile, changePassword, updateCompany, uploadLogo, deleteLogo, savePushSubscription, removePushSubscription } from './actions'
import LogoUpload from '@/components/logo-upload'
import DeleteAccount from '@/components/delete-account'
import PushToggle from '@/components/push-toggle'

const inputClass =
  'mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-cyan-400'

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>
}) {
  const { error, ok } = await searchParams
  const { supabase, user, membership } = await requireCompany()
  const isAdmin = membership.role === 'admin'

  const { data: company } = await supabase
    .from('companies')
    .select('name, vat, address, zip, city, province, logo_path')
    .eq('id', membership.company_id)
    .maybeSingle()

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .maybeSingle()

  const logoUrl = company?.logo_path ? '/api/logo' : null

  const name = profile?.full_name ?? ''
  const initial = (name || user.email || '?').trim().charAt(0).toUpperCase()

  return (
    <main className="min-h-screen bg-[var(--bg)] p-6 text-[var(--text)]">
      <div className="mx-auto max-w-2xl">
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]">
          &larr; Torna alla dashboard
        </Link>

        <div className="mt-6 flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 text-2xl font-bold text-neutral-950">
            {logoUrl ? <img src={logoUrl} alt="" className="h-16 w-16 shrink-0 rounded-full object-cover" /> : initial}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold">{name || 'Il tuo profilo'}</h1>
            <p className="truncate text-sm text-[var(--muted)]">{user.email}</p>
            {isAdmin && (
              <LogoUpload
                hasLogo={Boolean(company?.logo_path)}
                upload={uploadLogo}
                remove={deleteLogo}
              />
            )}
          </div>
        </div>


        {error && (
          <p className="mt-4 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">{error}</p>
        )}
        {ok && (
          <p className="mt-4 rounded-lg border border-green-400/30 bg-green-400/10 p-3 text-sm text-green-200">{ok}</p>
        )}

        <section className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="font-semibold">Dati personali</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">Il nome viene mostrato agli altri utenti. Se cambi l'email ricevi un link di conferma sul nuovo indirizzo.</p>

          <form action={updateProfile} className="mt-5 space-y-4">
            <div>
              <label className="text-sm font-medium">Nome</label>
              <input name="full_name" type="text" defaultValue={name} className={inputClass} />
            </div>
            <div>
              <label className="text-sm font-medium">Email</label>
              <input name="email" type="email" defaultValue={user.email ?? ''} className={inputClass} />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2.5 text-sm font-semibold text-neutral-950 shadow-lg shadow-cyan-500/20 hover:brightness-110"
            >
              Salva modifiche
            </button>
          </form>
        </section>

        {isAdmin && (
          <section className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="font-semibold">Dati azienda</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">Compaiono nell&apos;intestazione dei PDF.</p>
            <form action={updateCompany} className="mt-5 space-y-4">
              <div>
                <label className="text-sm font-medium">Ragione sociale</label>
                <input name="name" type="text" required defaultValue={company?.name ?? ''} className={inputClass} />
              </div>
              <div>
                <label className="text-sm font-medium">Partita IVA</label>
                <input name="vat" type="text" defaultValue={company?.vat ?? ''} className={inputClass} />
              </div>
              <div>
                <label className="text-sm font-medium">Indirizzo</label>
                <input name="address" type="text" defaultValue={company?.address ?? ''} className={inputClass} />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-sm font-medium">CAP</label>
                  <input name="zip" type="text" defaultValue={company?.zip ?? ''} className={inputClass} />
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium">Città</label>
                  <input name="city" type="text" defaultValue={company?.city ?? ''} className={inputClass} />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Provincia</label>
                <input name="province" type="text" maxLength={2} defaultValue={company?.province ?? ''} className={inputClass} />
              </div>
              <button type="submit" className="rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2.5 text-sm font-semibold text-neutral-950 shadow-lg shadow-cyan-500/20 hover:brightness-110">
                Salva dati azienda
              </button>
            </form>
          </section>
        )}

        <section className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="font-semibold">Sicurezza</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">Minimo 6 caratteri. Verrai disconnesso dagli altri dispositivi.</p>

          <form action={changePassword} className="mt-5 space-y-4">
            <div>
              <label className="text-sm font-medium">Nuova password</label>
              <input name="password" type="password" required minLength={6} className={inputClass} />
            </div>
            <button
              type="submit"
              className="rounded-lg border border-[var(--border)] px-5 py-2.5 text-sm font-medium hover:bg-[var(--bg)]"
            >
              Cambia password
            </button>
          </form>
        </section>
                        <section className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="font-semibold">Notifiche push</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Ricevi sul telefono gli avvisi di scadenza, senza aspettare l&apos;email. Funziona con
            l&apos;app installata o il sito aperto nel browser.
          </p>
          <PushToggle save={savePushSubscription} remove={removePushSubscription} />
        </section>
<section className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="font-semibold">I tuoi dati</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Scarica un archivio con profilo, aziende, mezzi, scadenze, manutenzioni, documenti e registro
            attività in formato CSV.
          </p>
          <a
            href="/api/export/account"
            className="mt-5 inline-block rounded-lg border border-[var(--border)] px-5 py-2.5 text-sm font-medium hover:bg-[var(--bg)]"
          >
            Scarica i tuoi dati
          </a>
        </section>
<section className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="font-semibold">Eliminazione account</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Cancella l&apos;account e i dati collegati. Se sei l&apos;unico membro dell&apos;azienda viene
            cancellata anche quella, con mezzi, spese e documenti. L&apos;operazione è irreversibile.
          </p>
          <div className="mt-5">
            <DeleteAccount />
          </div>
        </section>
      </div>
    </main>
  )
}