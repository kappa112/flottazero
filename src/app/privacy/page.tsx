import Link from 'next/link'
import { getLocale } from '@/utils/i18n'
import LangSwitch from '@/components/lang-switch'

export const metadata = { title: 'Informativa privacy - FlottaZero' }

type Section = { h: string; ps: string[] }

const IT: Section[] = [
  {
    h: '1. Titolare del trattamento',
    ps: [
      'Danilo Capogna, insegna Core Service, Via Santa Elisabetta 4, 03022 Boville Ernica (FR). Per esercitare i diritti o per chiarimenti scrivi a privacy@flottazero.it indicando l indirizzo dell account.',
    ],
  },
  {
    h: '2. Categorie di dati trattati',
    ps: [
      'Dati di account (nome, email, password cifrata, ruolo), dati dell azienda cliente (ragione sociale, partita IVA, sede, logo), dati del parco mezzi (targa, marca, modello, telaio, chilometraggio, mezzo assegnato), scadenze e manutenzioni con relativi importi e fornitori, documenti caricati come libretti e polizze, log delle operazioni, dati di fatturazione gestiti da Stripe, indirizzi IP di connessione e, se attivi le notifiche push, l identificativo del dispositivo e le chiavi della sottoscrizione.',
    ],
  },
  {
    h: '3. Finalità e base giuridica',
    ps: [
      'I dati sono trattati per erogare il servizio e gestire l account (art. 6.1.b), per inviare i promemoria sulle scadenze, anche come notifica sul dispositivo, e le comunicazioni di servizio (art. 6.1.b), per gli adempimenti contabili e fiscali (art. 6.1.c), per la sicurezza del servizio e la tracciabilità delle operazioni (art. 6.1.f) e, previo consenso, per la misurazione delle campagne pubblicitarie (art. 6.1.a).',
    ],
  },
  {
    h: '4. Dati dei dipendenti delle aziende clienti',
    ps: [
      'Quando un azienda cliente assegna un mezzo a un proprio dipendente, i dati di quel dipendente sono trattati da FlottaZero in qualità di responsabile del trattamento ex art. 28 GDPR, su istruzione del cliente che ne è titolare. L informativa verso il dipendente è resa dall azienda datrice di lavoro.',
    ],
  },
  {
    h: '5. Conferimento dei dati',
    ps: [
      'I dati di account e quelli del parco mezzi sono necessari per usare il servizio: senza di essi non è possibile erogarlo. Il consenso ai cookie di misurazione è facoltativo e non incide sul funzionamento.',
    ],
  },
  {
    h: '6. Destinatari e trasferimenti fuori dall Unione Europea',
    ps: [
      'Il servizio si appoggia a Supabase (database, autenticazione e archiviazione, con dati ospitati in Irlanda), Vercel (hosting), Resend (invio email) e Stripe (pagamenti). Ciascuno tratta i dati come responsabile del trattamento ed è vincolato da un contratto ex art. 28. Vercel, Resend e in parte Stripe hanno sede negli Stati Uniti: il trasferimento avviene sulla base delle clausole contrattuali standard approvate dalla Commissione europea. I dati non sono ceduti a terzi per finalità di marketing.',
    ],
  },
  {
    h: '7. Periodo di conservazione',
    ps: [
      'Dati di account e dati aziendali: per la durata del rapporto e fino a 30 giorni dalla chiusura. Dati fiscali e documenti contabili: 10 anni per obbligo di legge. Dati dei mezzi, scadenze, manutenzioni e documenti caricati: fino alla dismissione del mezzo e comunque non oltre 12 mesi. Log delle operazioni: 12 mesi. Sottoscrizioni push: fino alla revoca o alla disattivazione del dispositivo. Dopo questi termini i dati sono cancellati o resi anonimi.',
    ],
  },
  {
    h: '8. Diritti dell interessato',
    ps: [
      'Puoi chiedere accesso (art. 15), rettifica (art. 16), cancellazione (art. 17), limitazione (art. 18), portabilità (art. 20) e opposizione (art. 21), oltre a revocare in ogni momento il consenso senza pregiudizio per il trattamento già svolto. La portabilità è disponibile anche in autonomia dal profilo, con il pulsante «Scarica i tuoi dati», che produce un archivio CSV. Le richieste si inviano a privacy@flottazero.it e sono evase entro un mese.',
      'Puoi proporre reclamo al Garante per la protezione dei dati personali, Piazza Venezia 11, 00187 Roma, sito garanteprivacy.it.',
    ],
  },
  {
    h: '9. Processi decisionali automatizzati',
    ps: ['Non sono adottate decisioni interamente automatizzate che producano effetti giuridici sull interessato.'],
  },
  {
    h: '10. Minori',
    ps: ['Il servizio è rivolto a utenti maggiorenni e ad aziende. Non sono raccolti consapevolmente dati di minori di 18 anni.'],
  },
  {
    h: '11. Modifiche',
    ps: ['Questa informativa può essere aggiornata. Le modifiche sostanziali sono comunicate via email o con un avviso nell applicazione.'],
  },
  {
    h: 'Cookie',
    ps: [
      'Sono usati cookie tecnici di sessione e una cache locale per il funzionamento offline. Con il consenso vengono usati cookie di misurazione di Meta per capire quali annunci portano registrazioni. Il consenso si presta dal banner e si conserva nel browser.',
    ],
  },
]
const EN: Section[] = [
  {
    h: '1. Data controller',
    ps: [
      'Danilo Capogna, trading as Core Service, Via Santa Elisabetta 4, 03022 Boville Ernica (FR), Italy. To exercise your rights or for clarifications write to privacy@flottazero.it quoting your account address.',
    ],
  },
  {
    h: '2. Categories of data',
    ps: [
      'Account data (name, email, hashed password, role), customer company data (company name, VAT number, address, logo), fleet data (plate, make, model, chassis, mileage, assigned vehicle), deadlines and jobs with amounts and suppliers, uploaded documents such as registration papers and policies, activity logs, billing data handled by Stripe, connection IP addresses and, if you enable push notifications, the device identifier and the subscription keys.',
    ],
  },
  {
    h: '3. Purposes and legal basis',
    ps: [
      'Data is processed to provide the service and manage the account (art. 6.1.b), to send deadline reminders, including as device notifications, and service communications (art. 6.1.b), for accounting and tax obligations (art. 6.1.c), for service security and traceability (art. 6.1.f) and, with consent, for advertising campaign measurement (art. 6.1.a).',
    ],
  },
  {
    h: '4. Customer employees',
    ps: [
      'When a customer assigns a vehicle to one of its employees, that employee data is processed by FlottaZero as processor under art. 28 GDPR, on the instructions of the customer as controller. The notice to the employee is given by the employer.',
    ],
  },
  {
    h: '5. Provision of data',
    ps: [
      'Account and fleet data are required to use the service. Consent to measurement cookies is optional and does not affect operation.',
    ],
  },
  {
    h: '6. Recipients and transfers outside the EU',
    ps: [
      'The service relies on Supabase (database, authentication and storage, data hosted in Ireland), Vercel (hosting), Resend (email delivery) and Stripe (payments). Each acts as processor under an art. 28 agreement. Vercel, Resend and part of Stripe are based in the United States: transfers rely on the standard contractual clauses approved by the European Commission. Data is not sold to third parties for marketing.',
    ],
  },
  {
    h: '7. Retention',
    ps: [
      'Account and company data: for the duration of the relationship and up to 30 days after closure. Tax data and accounting documents: 10 years by law. Vehicle, deadline, job and uploaded document data: until the vehicle is dismissed and in any case no longer than 12 months. Activity logs: 12 months. Push subscriptions: until revoked or the device is disabled. After these terms data is deleted or anonymised.',
    ],
  },
  {
    h: '8. Your rights',
    ps: [
      'You may request access (art. 15), rectification (art. 16), erasure (art. 17), restriction (art. 18), portability (art. 20) and objection (art. 21), and withdraw consent at any time without affecting prior processing. Portability is also available directly from the profile with the "Download your data" button, which produces a CSV archive. Requests go to privacy@flottazero.it and are answered within one month.',
      'You may lodge a complaint with the Italian data protection authority, Piazza Venezia 11, 00187 Roma, garanteprivacy.it.',
    ],
  },
  {
    h: '9. Automated decisions',
    ps: ['No fully automated decisions producing legal effects are taken.'],
  },
  {
    h: '10. Minors',
    ps: ['The service targets adults and companies. No data of users under 18 is knowingly collected.'],
  },
  {
    h: '11. Changes',
    ps: ['This notice may be updated. Material changes are communicated by email or in-app notice.'],
  },
  {
    h: 'Cookies',
    ps: [
      'Session cookies and a local cache are used for offline operation. With consent, Meta measurement cookies are used to understand which ads lead to sign-ups. Consent is given from the banner and stored in the browser.',
    ],
  },
]
export default async function PrivacyPage() {
  const locale = await getLocale()
  const sections = locale === 'en' ? EN : IT

  return (
    <main className="min-h-screen bg-[var(--bg)] px-6 py-16 text-[var(--text)]">
      <div className="mx-auto max-w-2xl space-y-6 text-sm leading-relaxed">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-[var(--muted)]">
            &larr; FlottaZero
          </Link>
          <LangSwitch back="/privacy" />
        </div>

        <h1 className="text-2xl font-bold text-[var(--text)]">
          {locale === 'en' ? 'Privacy notice' : 'Informativa privacy'}
        </h1>
        <p className="text-[var(--muted)]">
          {locale === 'en' ? 'Last updated: 4 December 2026' : 'Ultimo aggiornamento: 4 dicembre 2026'}
        </p>

        <p>
          {locale === 'en'
            ? 'This notice describes how FlottaZero, a fleet management service, processes personal data under art. 13 of Regulation (EU) 2016/679 (GDPR).'
            : 'Questa informativa descrive come FlottaZero, servizio di gestione del parco mezzi, tratta i dati personali ai sensi dell art. 13 del Regolamento UE 2016/679 (GDPR).'}
        </p>

        {sections.map((s) => (
          <div key={s.h} className="space-y-3">
            <h2 className="pt-4 font-semibold text-[var(--text)]">{s.h}</h2>
            {s.ps.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        ))}
      </div>
    </main>
  )
}