import Link from 'next/link'

export const metadata = { title: 'Informativa privacy - FlottaZero' }

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[var(--bg)] px-6 py-16 text-[var(--text)]">
      <div className="mx-auto max-w-2xl space-y-6 text-sm leading-relaxed">
        <Link href="/" className="text-[var(--muted)]">
          &larr; FlottaZero
        </Link>

        <h1 className="text-2xl font-bold text-[var(--text)]">Informativa privacy</h1>
        <p className="text-[var(--muted)]">Ultimo aggiornamento: 4 dicembre 2026</p>

        <p>
          Questa informativa descrive come FlottaZero, servizio di gestione del parco mezzi, tratta i
          dati personali ai sensi dell&apos;art. 13 del Regolamento UE 2016/679 (GDPR).
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">1. Titolare del trattamento</h2>
        <p>
          Danilo Capogna, insegna Core Service, Via Santa Elisabetta 4, 03022 Boville Ernica (FR).
          Per esercitare i diritti o per chiarimenti scrivi a privacy@flottazero.it indicando
          l&apos;indirizzo dell&apos;account.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">2. Categorie di dati trattati</h2>
        <p>
          Dati di account (nome, email, password cifrata, ruolo), dati dell&apos;azienda cliente
          (ragione sociale, partita IVA, sede, logo), dati del parco mezzi (targa, marca, modello,
          telaio, chilometraggio, mezzo assegnato), scadenze e manutenzioni con relativi importi e
          fornitori, documenti caricati come libretti e polizze, log delle operazioni, dati di
          fatturazione gestiti da Stripe e indirizzi IP di connessione.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">3. Finalità e base giuridica</h2>
        <p>
          I dati sono trattati per erogare il servizio e gestire l&apos;account (art. 6.1.b, esecuzione
          del contratto), per inviare i promemoria sulle scadenze, anche come notifica sul dispositivo, e le comunicazioni di servizio
          (art. 6.1.b), per gli adempimenti contabili e fiscali (art. 6.1.c, obbligo di legge), per la
          sicurezza del servizio e la tracciabilità delle operazioni (art. 6.1.f, interesse
          legittimo) e, previo consenso, per la misurazione delle campagne pubblicitarie (art. 6.1.a).
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">4. Dati dei dipendenti delle aziende clienti</h2>
        <p>
          Quando un&apos;azienda cliente assegna un mezzo a un proprio dipendente, i dati di quel
          dipendente sono trattati da FlottaZero in qualità di responsabile del trattamento ex art. 28
          GDPR, su istruzione del cliente che ne è titolare. L&apos;informativa verso il dipendente è
          resa dall&apos;azienda datrice di lavoro.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">5. Conferimento dei dati</h2>
        <p>
          I dati di account e quelli del parco mezzi sono necessari per usare il servizio: senza di
          essi non è possibile erogarlo. Il consenso ai cookie di misurazione è facoltativo e non
          incide sul funzionamento.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">6. Destinatari e trasferimenti fuori dall&apos;Unione Europea</h2>
        <p>
          Il servizio si appoggia a Supabase (database, autenticazione e archiviazione, con dati
          ospitati in Irlanda), Vercel (hosting), Resend (invio email) e Stripe (pagamenti). Ciascuno
          tratta i dati come responsabile del trattamento ed è vincolato da un contratto ex art. 28.
          Vercel, Resend e in parte Stripe hanno sede negli Stati Uniti: il trasferimento avviene sulla
          base delle clausole contrattuali standard approvate dalla Commissione europea. I dati non
          sono ceduti a terzi per finalità di marketing.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">7. Periodo di conservazione</h2>
        <p>
          Dati di account e dati aziendali: per la durata del rapporto e fino a 30 giorni dalla
          chiusura. Dati fiscali e documenti contabili: 10 anni per obbligo di legge. Dati dei mezzi,
          scadenze, manutenzioni e documenti caricati: fino alla dismissione del mezzo e comunque non
          oltre 12 mesi. Log delle operazioni: 12 mesi. Sottoscrizioni push: fino alla revoca o alla disattivazione del dispositivo. Dopo questi termini i dati sono cancellati o
          resi anonimi.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">8. Diritti dell&apos;interessato</h2>
        <p>
          Puoi chiedere accesso (art. 15), rettifica (art. 16), cancellazione (art. 17), limitazione
          (art. 18), portabilità (art. 20) e opposizione (art. 21), oltre a revocare in ogni momento
          il consenso senza pregiudizio per il trattamento già svolto. La portabilità è disponibile anche in autonomia dal profilo, con il pulsante «Scarica i tuoi dati», che produce un archivio CSV. Le richieste si inviano a
          privacy@flottazero.it e sono evase entro un mese.
        </p>
        <p>
          Puoi proporre reclamo al Garante per la protezione dei dati personali, Piazza Venezia 11,
          00187 Roma, sito garanteprivacy.it.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">9. Processi decisionali automatizzati</h2>
        <p>
          Non sono adottate decisioni interamente automatizzate che producano effetti giuridici
          sull&apos;interessato.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">10. Minori</h2>
        <p>
          Il servizio è rivolto a utenti maggiorenni e ad aziende. Non sono raccolti consapevolmente
          dati di minori di 18 anni.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">11. Modifiche</h2>
        <p>
          Questa informativa può essere aggiornata. Le modifiche sostanziali sono comunicate via email
          o con un avviso nell&apos;applicazione.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">Cookie</h2>
        <p>
          Sono usati cookie tecnici di sessione e una cache locale per il funzionamento offline. Con il
          consenso vengono usati cookie di misurazione di Meta per capire quali annunci portano
          registrazioni. Il consenso si presta dal banner e si conserva nel browser.
        </p>
      </div>
    </main>
  )
}