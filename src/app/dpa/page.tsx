import Link from 'next/link'
import { getLocale } from '@/utils/i18n'
import LangSwitch from '@/components/lang-switch'

export const metadata = { title: 'Nomina a responsabile del trattamento - FlottaZero' }

export default async function DpaPage() {
  const locale = await getLocale()

  return (
    <main className="min-h-screen bg-[var(--bg)] px-6 py-16 text-[var(--text)]">
      <div className="mx-auto max-w-2xl space-y-6 text-sm leading-relaxed">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-[var(--muted)]">
            &larr; FlottaZero
          </Link>
          <LangSwitch back="/dpa" />
        </div>

        {locale === 'en' && (
          <p className="rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-200">
            This document is currently available in Italian only. For an English version write to privacy@flottazero.it.
          </p>
        )}

        <h1 className="text-2xl font-bold text-[var(--text)]">
          Nomina a responsabile del trattamento
        </h1>
        <p className="text-[var(--muted)]">Ai sensi dell&apos;art. 28 del Regolamento UE 2016/679</p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">1. Parti</h2>
        <p>
          <strong>Titolare:</strong> l&apos;azienda cliente che crea l&apos;account, di seguito
          &quot;Titolare&quot;.
        </p>
        <p>
          <strong>Responsabile:</strong> Danilo Capogna, insegna Core Service, Via Santa Elisabetta 4,
          03022 Boville Ernica (FR), di seguito &quot;Responsabile&quot;.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">2. Oggetto e durata</h2>
        <p>
          Il Titolare affida al Responsabile il trattamento dei dati personali necessari a erogare il
          servizio FlottaZero: gestione del parco mezzi, scadenze, manutenzioni, archivio documentale e
          assegnazione dei mezzi ai dipendenti. La nomina dura per tutta la vigenza del contratto di
          servizio e cessa alla chiusura dell&apos;account.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">3. Categorie di interessati e di dati</h2>
        <p>
          <strong>Interessati:</strong> dipendenti e collaboratori del Titolare a cui sono assegnati i
          mezzi, referenti indicati dal Titolare.
        </p>
        <p>
          <strong>Dati:</strong> nome ed email dei dipendenti, assegnazione del mezzo, chilometraggio,
          targhe, scadenze, voci di manutenzione e spesa, documenti caricati come libretti e polizze,
          log delle operazioni.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">4. Istruzioni</h2>
        <p>
          Il Responsabile tratta i dati solo su istruzione documentata del Titolare, che coincide con
          l&apos;uso ordinario delle funzioni del servizio, e non li usa per finalità proprie. Se un
          obbligo di legge impone un trattamento diverso, il Responsabile ne informa il Titolare.
        </p>        <h2 className="pt-4 font-semibold text-[var(--text)]">5. Obblighi del Responsabile</h2>
        <p>
          Il Responsabile si impegna a: garantire la riservatezza del personale autorizzato; adottare
          le misure di sicurezza dell&apos;art. 32, tra cui cifratura in transito, isolamento dei dati
          per azienda tramite policy di accesso, archiviazione privata dei file e accesso con URL
          firmati; assistere il Titolare nell&apos;evasione delle richieste degli interessati e nella
          valutazione d&apos;impatto; notificare al Titolare ogni violazione dei dati personali entro
          24 ore dalla scoperta; restituire o cancellare i dati al termine del servizio, salvo i
          termini di conservazione di legge.
        </p>        <h2 className="pt-4 font-semibold text-[var(--text)]">6. Sub-responsabili</h2>
        <p>
          Il Titolare autorizza il ricorso ai seguenti sub-responsabili, necessari al funzionamento del
          servizio: Supabase (database, autenticazione e archiviazione, dati ospitati in Irlanda),
          Vercel (hosting), Resend (invio email) e Stripe (pagamenti). Il Responsabile impone loro
          obblighi equivalenti a quelli del presente atto e comunica con almeno 30 giorni di preavviso
          le sostituzioni, rispetto alle quali il Titolare può opporsi.
        </p>        <h2 className="pt-4 font-semibold text-[var(--text)]">7. Trasferimenti fuori dall&apos;Unione Europea</h2>
        <p>
          I dati sono conservati in Irlanda. Eventuali trasferimenti verso gli Stati Uniti avvengono
          sulla base delle clausole contrattuali standard approvate dalla Commissione europea.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">8. Audit</h2>
        <p>
          Il Titolare può chiedere, con preavviso di 15 giorni e non più di una volta l&apos;anno,
          informazioni sulle misure adottate e sull&apos;elenco aggiornato dei sub-responsabili.
        </p>        <h2 className="pt-4 font-semibold text-[var(--text)]">9. Accettazione</h2>
        <p>
          La nomina si perfeziona con l&apos;accettazione in fase di creazione dell&apos;azienda
          nell&apos;applicazione. Per le aziende che richiedono un atto firmato si scrive a
          privacy@flottazero.it.
        </p>
      </div>
    </main>
  )
}