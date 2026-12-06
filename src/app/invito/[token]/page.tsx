import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { acceptInvitation } from './actions'
import { getLocale, pick } from '@/utils/i18n'

export default async function InvitoPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>
  searchParams: Promise<{ error?: string }>
}) {
  const { token } = await params
  const { error } = await searchParams
  const locale = await getLocale()
  const t = (it: string, en: string) => pick(locale, it, en)
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const { data } = await supabase.rpc('get_invite', { p_token: token })
  const inv = (data ?? [])[0] as { email: string; company_name: string; role: string } | undefined

  if (inv && !user) {
    const { data: existing, error: lookErr } = await supabase.rpc('find_user_by_email', { p_email: inv.email })
    if (!lookErr && !existing) {
      redirect('/signup?email=' + encodeURIComponent(inv.email) + '&next=/invito/' + token)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] p-6 text-[var(--text)]">
      <div className="w-full max-w-sm rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-2xl shadow-black/20">
        <Link href="/" className="mb-6 flex items-center justify-center gap-2.5">
          <img src="/icon-192.png" alt="" width={40} height={40} className="rounded-xl" />
          <span className="text-lg font-bold tracking-tight">FlottaZero</span>
        </Link>
        {!inv ? (
          <>
            <h1 className="text-xl font-bold">{t('Invito non valido', 'Invalid invite')}</h1>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {t('Il link è scaduto oppure è già stato usato.', 'The link expired or has already been used.')}
            </p>
            <Link href="/login" className="mt-5 block rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2.5 text-center font-semibold text-neutral-950">
              Vai al login
            </Link>
          </>
        ) : (
          <>
            <h1 className="text-xl font-bold">{t('Invito a', 'Invite to')} {inv.company_name}</h1>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {t('Sei stato invitato come', 'You were invited as')} {inv.role === 'admin' ? t('titolare', 'owner') : t('dipendente', 'driver')} {t("con l'indirizzo", 'with the address')} {inv.email}.
            </p>

            {error && (
              <p className="mt-4 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">
                {error}
              </p>
            )}
            {!user ? (
              <div className="mt-5 space-y-2">
                <Link
                  href={'/login?next=/invito/' + token}
                  className="block rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2.5 text-center font-semibold text-neutral-950"
                >
                  Accedi e accetta
                </Link>
                <Link
                  href={'/signup?email=' + encodeURIComponent(inv.email) + '&next=/invito/' + token}
                  className="block rounded-lg border border-[var(--border)] px-4 py-2.5 text-center text-sm font-medium"
                >
                  Crea un account
                </Link>
              </div>
            ) : (
              <form action={acceptInvitation} className="mt-5">
                <input type="hidden" name="token" value={token} />
                <button
                  type="submit"
                  className="w-full rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2.5 font-semibold text-neutral-950"
                >
                  {t("Accetta l'invito", 'Accept the invite')}
                </button>

</form>
            )}
          </>
        )}
      </div>
    </main>
  )
}
