import Link from 'next/link'
import { redirect } from 'next/navigation'
import { requireCompany } from '@/utils/context'
import { getLocale, pick } from '@/utils/i18n'

type Entry = {
  id: string
  user_id: string | null
  entity: string
  detail: string | null
  created_at: string
}

type Member = { user_id: string; full_name: string | null; email: string | null }

export default async function ActivityPage() {
  const { supabase, membership } = await requireCompany()
  const locale = await getLocale()
  const t = (it: string, en: string) => pick(locale, it, en)
  if (membership.role !== 'admin') redirect('/dashboard')

  const { data } = await supabase
    .from('activity_log')
    .select('id, user_id, entity, detail, created_at')
    .eq('company_id', membership.company_id)
    .order('created_at', { ascending: false })
    .limit(200)

  const entries = (data ?? []) as Entry[]

  const { data: membersData } = await supabase.rpc('list_company_members', {
    p_company_id: membership.company_id,
  })
  const members = (membersData ?? []) as Member[]
  const nameOf = (id: string | null) => {
    if (!id) return t('Sistema', 'System')
    const m = members.find((x) => x.user_id === id)
    return m ? m.full_name || m.email || t('Utente', 'User') : t('Utente', 'User')
  }

  return (
    <main className="min-h-screen bg-[var(--bg)] text-[var(--text)] p-6">
      <div className="mx-auto max-w-3xl">
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]">
          &larr; {t('Torna alla dashboard', 'Back to dashboard')}
        </Link>

        <h1 className="mt-4 text-xl font-bold text-cyan-500">{t('Registro attività', 'Activity log')}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("Ultime 200 operazioni dell'azienda.", 'Last 200 company operations.')}</p>

        {entries.length === 0 ? (
          <p className="mt-6 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 text-center text-[var(--muted)]">
            Nessuna attività registrata.
          </p>
        ) : (
          <ul className="mt-6 divide-y divide-neutral-100 overflow-hidden border-t-2 border-t-cyan-400/70 rounded-xl bg-[var(--surface)] shadow-sm">
            {entries.map((e) => (
              <li key={e.id} className="flex items-start justify-between gap-4 px-4 py-3">
                <div>
                  <p className="text-sm text-[var(--text)]">{e.detail ?? e.entity}</p>
                  <p className="text-xs text-[var(--muted)]">
                    {nameOf(e.user_id)} - <span className="capitalize">{e.entity}</span>
                  </p>
                </div>
                <p className="shrink-0 text-xs text-[var(--muted)]">
                  {new Date(e.created_at).toLocaleString(locale === 'en' ? 'en-GB' : 'it-IT')}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}