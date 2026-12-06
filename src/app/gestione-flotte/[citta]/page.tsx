import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

const CITIES = [
  {
    slug: 'milano',
    name: 'Milano',
    intro:
      'A Milano le aree B e C, i cantieri del M4 e il traffico urbano rendono ogni fermo mezzo un costo immediato. Una revisione scaduta o una polizza non rinnovata bloccano la consegna in giornata.',
    settori: ['Trasporto urbano', 'Edilizia', 'Studi professionali'],
  },
  {
    slug: 'roma',
    name: 'Roma',
    intro:
      'A Roma le targhe dispari, le fasce di divieto e i controlli in zona ZTL colpiscono soprattutto chi lavora con furgoni e commerciali. Le scadenze vanno tenute avanti, non recuperate.',
    settori: ['Logistica', 'Commercio', 'Artigianato'],
  },
  {
    slug: 'torino',
    name: 'Torino',
    intro:
      'A Torino il tessuto industriale e le tante imprese di subfornitura impongono mezzi sempre in regola: un documento scaduto ferma la linea e il cliente non aspetta.',
    settori: ['Metalmeccanica', 'Trasporto conto terzi', 'Installazione impianti'],
  },
  {
    slug: 'napoli',
    name: 'Napoli',
    intro:
      'A Napoli la consegna porta a porta e i rientri serali non lasciano tempo per rincorrere scadenze. Meglio un avviso 30 giorni prima che una multa sul mezzo fermo.',
    settori: ['Distribuzione', 'Ristorazione', 'Servizi alla persona'],
  },
  {
    slug: 'bologna',
    name: 'Bologna',
    intro:
      'A Bologna la ZTL del centro storico e le limitazioni ai diesel rendono la gestione documentale dei mezzi una questione quotidiana per chi consegna in città.',
    settori: ['Logistica urbana', 'Meccanica', 'Servizi'],
  },
  {
    slug: 'firenze',
    name: 'Firenze',
    intro:
      'A Firenze il centro storico è quasi tutto ZTL e chi lavora tra le due sponde dell’Arno ha bisogno di sapere sempre quali mezzi sono regolari e disponibili.',
    settori: ['Artigianato', 'Turismo', 'Commercio'],
  },
  {
    slug: 'genova',
    name: 'Genova',
    intro:
      'A Genova il porto e le strade strette in salita mettono sotto stress qualunque flotta. Il rinnovo di polizze e revisioni va tracciato, non affidato alla memoria.',
    settori: ['Porto e spedizioni', 'Edilizia', 'Commercio marittimo'],
  },
  {
    slug: 'bari',
    name: 'Bari',
    intro:
      'A Bari la distribuzione verso la costa e l entroterra impone mezzi in ordine e documenti pronti in caso di controllo lungo la statale.',
    settori: ['Agroalimentare', 'Trasporto', 'Edilizia'],
  },
  {
    slug: 'palermo',
    name: 'Palermo',
    intro:
      'A Palermo il caldo estivo e le distanze urbane accorciano la vita di gomme e motori: tenere sotto controllo tagliandi e revisioni evita guasti e sanzioni.',
    settori: ['Commercio', 'Servizi', 'Ristorazione'],
  },
  {
    slug: 'verona',
    name: 'Verona',
    intro:
      'A Verona la logistica verso il lago e la pianura si scontra con i limiti di traffico del centro. Sapere prima quali mezzi sono in regola evita viaggi a vuoto.',
    settori: ['Vino e agroalimentare', 'Logistica', 'Turismo'],
  },
  {
    slug: 'padova',
    name: 'Padova',
    intro:
      'A Padova il tessuto di piccole imprese lavora su commesse strette: un mezzo fermo per un bollo scaduto fa saltare la consegna e il rapporto con il cliente.',
    settori: ['Metalmeccanica', 'Commercio', 'Servizi tecnici'],
  },
  {
    slug: 'bergamo',
    name: 'Bergamo',
    intro:
      'A Bergamo la vicinanza all’aeroporto e le tante aziende di trasporto richiedono una gestione documentale precisa, verificabile a ogni controllo.',
    settori: ['Trasporto merci', 'Edilizia', 'Industria'],
  },
  {
    slug: 'brescia',
    name: 'Brescia',
    intro:
      'A Brescia il comparto industriale muove molti veicoli commerciali: tenere revisioni e polizze allineate significa non fermare mai la produzione.',
    settori: ['Siderurgia', 'Meccanica', 'Autotrasporto'],
  },
  {
    slug: 'modena',
    name: 'Modena',
    intro:
      'A Modena il distretto dei motori convive con una forte presenza di artigiani e officine: la cura del mezzo è cultura, tracciarla è il passo successivo.',
    settori: ['Automotive', 'Officine', 'Agroalimentare'],
  },
  {
    slug: 'parma',
    name: 'Parma',
    intro:
      'A Parma la filiera alimentare impone catene del freddo e tempi certi: un documento scaduto su un furgone frigorifero blocca la distribuzione.',
    settori: ['Alimentare', 'Distribuzione', 'Servizi'],
  },
  {
    slug: 'trieste',
    name: 'Trieste',
    intro:
      'A Trieste il porto e i valichi di confine richiedono mezzi e documenti sempre in ordine, con controlli frequenti e margini di tempo ridotti.',
    settori: ['Logistica portuale', 'Spedizioni', 'Commercio'],
  },
  {
    slug: 'catania',
    name: 'Catania',
    intro:
      'A Catania le temperature e le salite dell’entroterra etneo stressano i mezzi: la manutenzione programmata costa meno di un fermo improvviso.',
    settori: ['Commercio', 'Turismo', 'Servizi'],
  },
  {
    slug: 'cagliari',
    name: 'Cagliari',
    intro:
      'A Cagliari gli spostamenti verso l’interno sono lunghi e i ricambi non sempre disponibili in giornata: anticipare le scadenze fa la differenza.',
    settori: ['Turismo', 'Commercio', 'Servizi pubblici'],
  },
]

const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.flottazero.it'
export function generateStaticParams() {
  return CITIES.map((c) => ({ citta: c.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ citta: string }>
}): Promise<Metadata> {
  const { citta } = await params
  const city = CITIES.find((c) => c.slug === citta)
  if (!city) return {}

  return {
    title: 'Gestione scadenze mezzi a ' + city.name + ' | FlottaZero',
    description:
      'Software per tenere sotto controllo assicurazioni, bolli, revisioni e documenti dei mezzi aziendali a ' +
      city.name +
      '. Avvisi a 30, 15 e 7 giorni.',
    alternates: { canonical: base + '/gestione-flotte/' + city.slug },
  }
}

export default async function CityPage({ params }: { params: Promise<{ citta: string }> }) {
  const { citta } = await params
  const city = CITIES.find((c) => c.slug === citta)
  if (!city) notFound()

  const others = CITIES.filter((c) => c.slug !== city.slug).slice(0, 8)
  return (
    <main className="landing-dark min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="border-b border-[var(--header-border)]" style={{ background: 'var(--header-bg)' }}>
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <img src="/icon-192.png" alt="" width={36} height={36} className="rounded-xl" />
            <span className="font-bold tracking-tight">FlottaZero</span>
          </Link>
          <Link href="/signup" className="rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-sm font-semibold text-neutral-950">
            Prova gratis
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-xs uppercase tracking-widest text-cyan-400">Scadenze mezzi a {city.name}</p>
        <h1 className="mt-3 text-4xl font-bold leading-tight tracking-tight">
          Assicurazioni, bolli e revisioni dei tuoi mezzi sotto controllo a {city.name}
        </h1>
        <p className="mt-5 text-lg text-[var(--muted)]">
          FlottaZero tiene in un unico posto le scadenze dei veicoli aziendali e avvisa te e chi guida a 30, 15 e 7 giorni. Niente fogli, niente promemoria sul telefono.
        </p>
        <p className="mt-4 text-base leading-relaxed text-[var(--muted)]">{city.intro}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          {city.settori.map((s) => (
            <span key={s} className="rounded-full border border-cyan-400/20 px-3 py-1 text-cyan-300">
              {s}
            </span>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/signup" className="rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3 font-semibold text-neutral-950">
            Inizia gratis
          </Link>
          <Link href="/login" className="rounded-xl border border-cyan-400/40 px-6 py-3 font-medium text-cyan-200">
            Ho già un account
          </Link>
        </div>
        <div className="mt-14 grid gap-4 sm:grid-cols-3">
          {[
            { t: 'Multa evitata', d: 'Un bollo o una revisione scaduti fermano il mezzo e costano sanzioni.' },
            { t: 'Mezzo sempre operativo', d: 'Chi guida riceve l’avviso e carica il documento rinnovato.' },
            { t: 'Archivio ordinato', d: 'Polizze, libretti e fatture agganciati alla targa giusta.' },
          ].map((b) => (
            <div key={b.t} className="rounded-xl border border-cyan-400/15 bg-[var(--surface)] p-5">
              <p className="font-semibold text-cyan-300">{b.t}</p>
              <p className="mt-2 text-sm text-[var(--muted)]">{b.d}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-14 text-2xl font-bold tracking-tight">Come funziona</h2>
        <ol className="mt-4 space-y-3 text-sm text-[var(--muted)]">
          <li>1. Inserisci i mezzi con targa e dati del veicolo.</li>
          <li>2. Registri assicurazione, bollo, revisione e tagliando con la data.</li>
          <li>3. Assegni il mezzo al dipendente, che vede solo i suoi e riceve gli avvisi.</li>
        </ol>

        <h2 className="mt-14 text-2xl font-bold tracking-tight">Perché serve a un’azienda di {city.name}</h2>
        <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
          Chi gestisce furgoni, auto commerciali o motrici a {city.name} sa che le scadenze non aspettano: un documento scaduto blocca il cantiere, la consegna o il servizio. Un foglio Excel condiviso invecchia in una settimana e nessuno lo aggiorna. FlottaZero mette la scadenza accanto alla targa e manda l’avviso a chi deve agire, con 30 giorni di preavviso.
        </p>
        <h2 className="mt-14 text-2xl font-bold tracking-tight">Domande frequenti</h2>
        <div className="mt-4 space-y-4 text-sm">
          <div>
            <p className="font-medium">Quanto costa?</p>
            <p className="mt-1 text-[var(--muted)]">Da 9 euro al mese per 3 mezzi. Il piano Azienda arriva a 20 mezzi con utenti illimitati.</p>
          </div>
          <div>
            <p className="font-medium">Serve installare qualcosa?</p>
            <p className="mt-1 text-[var(--muted)]">No, funziona dal browser e dal telefono, anche come app sulla schermata iniziale.</p>
          </div>
          <div>
            <p className="font-medium">I dipendenti vedono tutti i mezzi?</p>
            <p className="mt-1 text-[var(--muted)]">No. Ogni dipendente vede solo i mezzi assegnati e le relative scadenze.</p>
          </div>
          <div>
            <p className="font-medium">Posso disdire?</p>
            <p className="mt-1 text-[var(--muted)]">Sì, dal portale di fatturazione, in qualsiasi momento.</p>
          </div>
        </div>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: [
                {
                  '@type': 'Question',
                  name: 'Quanto costa FlottaZero?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'Da 9 euro al mese per 3 mezzi. Il piano Azienda arriva a 20 mezzi con utenti illimitati e export PDF.',
                  },
                },
                {
                  '@type': 'Question',
                  name: 'Serve installare qualcosa?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'No, funziona dal browser e dal telefono, anche come app sulla schermata iniziale.',
                  },
                },
                {
                  '@type': 'Question',
                  name: 'I dipendenti vedono tutti i mezzi?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'No. Ogni dipendente vede solo i mezzi assegnati e le relative scadenze.',
                  },
                },
                {
                  '@type': 'Question',
                  name: 'Posso disdire?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'Si, dal portale di fatturazione, in qualsiasi momento.',
                  },
                },
              ],
            }),
          }}
        />
        <div className="mt-14 rounded-2xl border border-cyan-400/20 bg-cyan-400/5 p-8 text-center">
          <p className="text-xl font-bold">Prova FlottaZero con il primo mezzo</p>
          <p className="mt-2 text-sm text-[var(--muted)]">Due minuti, nessuna carta di credito.</p>
          <Link href="/signup" className="mt-5 inline-block rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3 font-semibold text-neutral-950">
            Crea l’account
          </Link>
        </div>

        <h2 className="mt-14 text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">Altre città</h2>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          {others.map((c) => (
            <Link key={c.slug} href={'/gestione-flotte/' + c.slug} className="rounded-full border border-[var(--border)] px-3 py-1 text-[var(--muted)]">
              {c.name}
            </Link>
          ))}
        </div>
      </section>
    </main>
  )
}
