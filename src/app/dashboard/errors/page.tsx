import Link from 'next/link'
import { requireCompany } from '@/utils/context'
import { getLocale, pick } from '@/utils/i18n'

export default async function ErrorsPage() {
  const { supabase, membership } = await requireCompany()
  const locale = await getLocale()
  const t = (it: string, en: string) => pick(locale, it, en)

  const { data } = await supabase
    .from('error_logs')
    .select('id, created_at, message, path, method, stack')
    .order('created_at', { ascending: false })
    .limit(50)

  const rows = data ?? []

  return (
    <main className="min-h-screen bg-[var(--bg)] p-6 text-[var(--text)]">
      <div className="mx-auto max-w-3xl space-y-4">
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted)] hover:bg-[var(--surface)]">
          &larr; {t('Torna alla dashboard', 'Back to dashboard')}
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">{t('Errori', 'Errors')}</h1>
        <p className="text-sm text-[var(--muted)]">{t('Ultimi 50 errori registrati sul server.', 'Last 50 errors logged on the server.')}</p>

        {rows.length === 0 && <p className="text-sm text-[var(--muted)]">{t('Nessun errore registrato.', 'No errors logged.')}</p>}

        <ul className="space-y-2">
          {rows.map((r) => (
            <li key={r.id} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 text-sm">
              <p className="text-xs text-[var(--muted)]">{new Date(r.created_at).toLocaleString('it-IT')} - {r.method} {r.path}</p>
              <p className="mt-1 font-medium">{r.message}</p>
              {r.stack && (
                <details className="mt-2">
                  <summary className="cursor-pointer text-xs text-[var(--muted)]">{t('dettagli', 'details')}</summary>
                  <pre className="mt-2 overflow-x-auto whitespace-pre-wrap text-xs text-[var(--muted)]">{r.stack}</pre>
                </details>
              )}
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}