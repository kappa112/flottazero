import Link from 'next/link'

export const metadata = { title: 'Informativa privacy - FlottaZero' }

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#08090b] px-6 py-16 text-neutral-200">
      <div className="mx-auto max-w-2xl space-y-6 text-sm leading-relaxed">
        <Link href="/" className="text-neutral-400">
          &larr; FlottaZero
        </Link>

        <h1 className="text-2xl font-bold text-white">Informativa privacy</h1>
        <p className="text-neutral-400">Ultimo aggiornamento: 1 dicembre 2026</p>

        <h2 className="pt-4 font-semibold text-white">Titolare del trattamento</h2>
        <p>
          FlottaZero tratta i dati necessari a erogare il servizio di gestione del parco mezzi.
          Per esercitare i diritti previsti dal GDPR scrivi a support@venice.ai indicando
          l&apos;indirizzo dell&apos;account.
        </p>

        <h2 className="pt-4 font-semibold text-white">Dati raccolti</h2>
        <p>
          Dati di account (nome, email), dati aziendali (ragione sociale, partita IVA), dati del
          parco mezzi (targhe, modelli, scadenze), documenti caricati, voci di spesa, log delle
          operazioni e dati di fatturazione gestiti da Stripe.
        </p>

        <h2 className="pt-4 font-semibold text-white">Finalità e base giuridica</h2>
        <p>
          I dati servono a erogare il servizio, inviare i promemoria sulle scadenze, gestire gli
          abbonamenti e adempiere agli obblighi contabili. La base giuridica è l&apos;esecuzione del
          contratto e, per gli adempimenti fiscali, l&apos;obbligo di legge.
        </p>

        <h2 className="pt-4 font-semibold text-white">Fornitori</h2>
        <p>
          Il servizio si appoggia a Supabase (database, autenticazione e archiviazione file), Vercel
          (hosting), Resend (invio email) e Stripe (pagamenti). Ciascuno tratta i dati come
          responsabile del trattamento.
        </p>

        <h2 className="pt-4 font-semibold text-white">Conservazione</h2>
        <p>
          I dati restano finché l&apos;account è attivo. Alla chiusura vengono cancellati entro 30
          giorni, salvo i documenti contabili da conservare per legge.
        </p>

        <h2 className="pt-4 font-semibold text-white">Diritti</h2>
        <p>
          Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità e opposizione al
          trattamento, oltre a proporre reclamo al Garante privacy.
        </p>

        <h2 className="pt-4 font-semibold text-white">Cookie</h2>
        <p>
          Sono usati solo cookie tecnici di sessione e una cache locale per il funzionamento offline.
          Nessun cookie pubblicitario.
        </p>
      </div>
    </main>
  )
}