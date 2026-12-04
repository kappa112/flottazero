import Link from 'next/link'

export const metadata = { title: 'Cookie - FlottaZero' }

export default function CookiePage() {
  return (
    <main className="min-h-screen bg-[var(--bg)] px-6 py-16 text-[var(--text)]">
      <div className="mx-auto max-w-2xl space-y-6 text-sm leading-relaxed">
        <Link href="/" className="text-[var(--muted)]">
          &larr; FlottaZero
        </Link>

        <h1 className="text-2xl font-bold text-[var(--text)]">Cookie</h1>
        <p className="text-[var(--muted)]">Ultimo aggiornamento: 4 dicembre 2026</p>

        <p>
          FlottaZero usa cookie e memoria locale del browser. I cookie tecnici servono al
          funzionamento e non richiedono consenso; quelli di misurazione si attivano solo se li
          accetti.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">Cookie tecnici</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>sb-*</strong> — cookie di sessione di Supabase, tiene l&apos;accesso attivo.
            Durata: fino alla chiusura della sessione o alla scadenza del token.
          </li>
          <li>
            <strong>cookie-consent</strong> — memoria locale, salva la scelta fatta sul banner.
            Durata: fino alla cancellazione dal browser.
          </li>
          <li>
            <strong>cache locale</strong> — memoria locale dell&apos;applicazione, permette l&apos;uso
            offline della PWA.
          </li>
        </ul>

        <h2 className="pt-4 font-semibold text-[var(--text)]">Cookie di misurazione</h2>
        <p>
          Con il consenso viene caricato il pixel di Meta, che installa i cookie <strong>_fbp</strong>{' '}
          e <strong>_fbc</strong> per misurare le campagne e capire quali annunci portano
          registrazioni. Durata: 90 giorni. Il pixel non viene caricato se scegli &quot;solo
          necessari&quot;.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">Cambiare scelta</h2>
        <p>
          Puoi riaprire il banner dal link <strong>Cookie</strong> nel fondo di ogni pagina e
          scegliere di nuovo. Puoi anche cancellare i cookie dalle impostazioni del browser.
        </p>

        <p>
          Per il trattamento dei dati personali vedi l&apos;
          <Link href="/privacy" className="text-cyan-500">informativa privacy</Link>.
        </p>
      </div>
    </main>
  )
}