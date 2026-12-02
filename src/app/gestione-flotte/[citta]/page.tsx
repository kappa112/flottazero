import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

const CITIES = [
  { slug: 'milano', name: 'Milano' },
  { slug: 'roma', name: 'Roma' },
  { slug: 'torino', name: 'Torino' },
  { slug: 'napoli', name: 'Napoli' },
  { slug: 'bologna', name: 'Bologna' },
  { slug: 'firenze', name: 'Firenze' },
  { slug: 'genova', name: 'Genova' },
  { slug: 'bari', name: 'Bari' },
  { slug: 'palermo', name: 'Palermo' },
  { slug: 'verona', name: 'Verona' },
  { slug: 'padova', name: 'Padova' },
  { slug: 'bergamo', name: 'Bergamo' },
  { slug: 'brescia', name: 'Brescia' },
  { slug: 'modena', name: 'Modena' },
  { slug: 'parma', name: 'Parma' },
  { slug: 'trieste', name: 'Trieste' },
  { slug: 'catania', name: 'Catania' },
  { slug: 'cagliari', name: 'Cagliari' },
]

const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://flottazero.vercel.app'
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
            { t: 'Mezzo sempre operativo', d: 'Chi guida riceve l avviso e carica il documento rinnovato.' },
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

        <h2 className="mt-14 text-2xl font-bold tracking-tight">Perché serve a un azienda di {city.name}</h2>
        <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
          Chi gestisce furgoni, auto commerciali o motrici a {city.name} sa che le scadenze non aspettano: un documento scaduto blocca il cantiere, la consegna o il servizio. Un foglio Excel condiviso invecchia in una settimana e nessuno lo aggiorna. FlottaZero mette la scadenza accanto alla targa e manda l avviso a chi deve agire, con 30 giorni di preavviso.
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

        <div className="mt-14 rounded-2xl border border-cyan-400/20 bg-cyan-400/5 p-8 text-center">
          <p className="text-xl font-bold">Prova FlottaZero con il primo mezzo</p>
          <p className="mt-2 text-sm text-[var(--muted)]">Due minuti, nessuna carta di credito.</p>
          <Link href="/signup" className="mt-5 inline-block rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3 font-semibold text-neutral-950">
            Crea l account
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
