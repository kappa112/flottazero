import Link from 'next/link'
import { getLocale } from '@/utils/i18n'
import LangSwitch from '@/components/lang-switch'

export const metadata = { title: 'Termini di servizio - FlottaZero' }

export default async function TerminiPage() {
  const locale = await getLocale()

  return (
    <main className="min-h-screen bg-[var(--bg)] px-6 py-16 text-[var(--text)]">
      <div className="mx-auto max-w-2xl space-y-6 text-sm leading-relaxed">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-[var(--muted)]">
            &larr; FlottaZero
          </Link>
          <LangSwitch back="/termini" />
        </div>

                {locale === 'en' && (
          <p className="rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-200">
            This document is currently available in Italian only. For an English version write to privacy@flottazero.it.
          </p>
        )}
<h1 className="text-2xl font-bold text-[var(--text)]">Termini di servizio</h1>
        <p className="text-[var(--muted)]">Ultimo aggiornamento: 1 dicembre 2026</p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">Oggetto</h2>
        <p>
          FlottaZero è un software in abbonamento per gestire scadenze, documenti e spese del parco
          mezzi. L&apos;uso implica l&apos;accettazione di questi termini.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">Account</h2>
        <p>
          L&apos;azienda è responsabile delle credenziali e delle attività svolte dagli utenti che
          invita. I dati inseriti devono essere veritieri e riferiti a mezzi di cui si ha titolo.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">Piani e pagamenti</h2>
        <p>
          I piani hanno i limiti indicati nella pagina prezzi. L&apos;abbonamento si rinnova
          mensilmente e si disdice dal portale di fatturazione; resta attivo fino alla fine del
          periodo pagato. Il mancato pagamento comporta la sospensione.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">Limiti di responsabilità</h2>
        <p>
          FlottaZero aiuta a ricordare le scadenze ma non sostituisce gli obblighi di legge del
          proprietario del mezzo. Il servizio è fornito &quot;così com&apos;è&quot; e non risponde di
          sanzioni derivanti da dati inseriti in modo errato o da promemoria non recapitati.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">Disponibilità</h2>
        <p>
          Il servizio può essere sospeso per manutenzione. Sono esclusi i danni indiretti e, salvo
          dolo, il risarcimento è limitato a quanto pagato negli ultimi dodici mesi.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">Recesso</h2>
        <p>
          Puoi disdire in qualsiasi momento dal portale; i dati restano consultabili fino alla
          scadenza del periodo pagato.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">Legge applicabile</h2>
        <p>Si applica la legge italiana.</p>
      </div>
    </main>
  )
}