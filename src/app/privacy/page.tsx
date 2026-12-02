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
        <p className="text-[var(--muted)]">Ultimo aggiornamento: 1 dicembre 2026</p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">Titolare del trattamento</h2>
        <p>
          FlottaZero tratta i dati necessari a erogare il servizio di gestione del parco mezzi.
          Per esercitare i diritti previsti dal GDPR scrivi a support@venice.ai indicando
          l&apos;indirizzo dell&apos;account.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">Dati raccolti</h2>
        <p>
          Dati di account (nome, email), dati aziendali (ragione sociale, partita IVA), dati del
          parco mezzi (targhe, modelli, scadenze), documenti caricati, voci di spesa, log delle
          operazioni e dati di fatturazione gestiti da Stripe.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">Finalità e base giuridica</h2>
        <p>
          I dati servono a erogare il servizio, inviare i promemoria sulle scadenze, gestire gli
          abbonamenti e adempiere agli obblighi contabili. La base giuridica è l&apos;esecuzione del
          contratto e, per gli adempimenti fiscali, l&apos;obbligo di legge.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">Fornitori</h2>
        <p>
          Il servizio si appoggia a Supabase (database, autenticazione e archiviazione file), Vercel
          (hosting), Resend (invio email) e Stripe (pagamenti). Ciascuno tratta i dati come
          responsabile del trattamento.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">Conservazione</h2>
        <p>
          I dati restano finché l&apos;account è attivo. Alla chiusura vengono cancellati entro 30
          giorni, salvo i documenti contabili da conservare per legge.
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">Diritti</h2>
        <p>
          Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità e opposizione al
          trattamento, oltre a proporre reclamo al Garante privacy.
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