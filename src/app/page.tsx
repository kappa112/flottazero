import CookiePrefs from '@/components/cookie-prefs'
import LangSwitch from '@/components/lang-switch'
import Link from 'next/link'

export const metadata = {
  alternates: { canonical: 'https://www.flottazero.it/', languages: { it: '/', en: '/en' } },
}

const features = [
  {
    title: 'Scadenze che non sfuggono',
    text: 'Assicurazioni, bollo, revisioni e tagliandi con avvisi a 30, 15 e 7 giorni. Il semaforo ti dice cosa scade prima.',
  },
  {
    title: 'Documenti al loro posto',
    text: 'Polizze, libretti e fatture agganciati al mezzo. Basta cartelline e file sparsi sul telefono.',
  },
  {
    title: 'Spese sotto controllo',
    text: 'Ogni intervento con data, importo e fornitore. Totali per mezzo e per periodo.',
  },
  {
    title: 'Chi guida aggiorna',
    text: 'Assegni il mezzo al dipendente: vede solo i suoi, carica i documenti, segnala le scadenze.',
  },
]

const steps = [
  { n: '01', title: 'Registri azienda', text: 'Un account e il nome azienda. Due minuti, nessuna carta.' },
  { n: '02', title: 'Inserisci i mezzi', text: 'Targa, modello, scadenze e documenti. Tutto in una scheda.' },
  { n: '03', title: 'Assegni e lasci lavorare', text: 'Inviti i dipendenti sui loro mezzi e il controllo diventa automatico.' },
]

const plans = [
  { slug: 'privato', name: 'Privato', price: '9,99', note: 'fino a 3 mezzi', features: ['Scadenze e avvisi', 'Archivio documenti', 'Registro spese', '1 utente'] },
  { slug: 'azienda', name: 'Azienda', price: '29,99', note: 'fino a 20 mezzi', highlight: true, features: ['Tutto del piano Privato', 'Utenti illimitati', 'Assegnazione mezzi', 'Filtri e ricerca'] },
  { slug: 'pro', name: 'Pro', price: '59,99', note: 'mezzi illimitati', features: ['Tutto del piano Azienda', 'Supporto prioritario', 'Formazione online', 'Export dati'] },
]

export default function LandingPage() {
  return (
    <main className="landing-dark min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <style>{`
        @keyframes glow { 0%,100% { opacity: .35 } 50% { opacity: .7 } }
        @keyframes float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-10px) } }
        .glow { animation: glow 7s ease-in-out infinite }
        .floaty { animation: float 9s ease-in-out infinite }
      `}</style>
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="glow absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-blue-600/30 blur-[130px]" />
        <div className="absolute right-[-10%] top-1/3 h-[380px] w-[380px] rounded-full bg-cyan-500/20 blur-[120px]" />
      </div>

      <header className="sticky top-0 z-30 border-b border-[var(--header-border)] backdrop-blur" style={{ background: "var(--header-bg)" }}>
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="flex items-center gap-2 text-lg font-bold tracking-tight">
            <img src="/icon-192.png" alt="" width={44} height={44} className="rounded-xl" />
            <span className="text-xl font-bold tracking-tight">FlottaZero</span>
          </span>
          <nav className="flex items-center gap-3 text-sm">
            <Link href="/en" className="text-[var(--header-muted)] hover:text-[var(--header-text)]">EN</Link>
            <Link href="/login" className="text-[var(--header-muted)] hover:text-[var(--header-text)]">Accedi</Link>
            <Link href="/signup" className="rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 font-semibold text-neutral-950 hover:brightness-110">Prova gratis</Link>
          </nav>
        </div>
      </header>

      <section className="relative mx-auto max-w-6xl px-6 pb-16 pt-20">
        <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-200">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
          Gestione parco mezzi per piccole flotte
        </span>

        <h1 className="mt-6 max-w-4xl text-5xl font-bold leading-[1.05] tracking-tight text-[var(--text)] sm:text-7xl">
          Zero scadenze
          <br />
          <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
            dimenticate.
          </span>
        </h1>

        <p className="mt-6 max-w-2xl text-lg text-[var(--muted)]">
          Tutto il tuo parco mezzi in una dashboard sola: assicurazioni, bolli, revisioni, documenti e spese. Chi guida aggiorna, tu controlli.
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Link href="/signup" className="rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3 font-semibold text-neutral-950 shadow-lg shadow-cyan-500/25 hover:brightness-110">
            Inizia gratis
          </Link>
          <Link href="/login" className="rounded-xl border border-cyan-400/40 px-6 py-3 font-medium text-cyan-200 hover:bg-cyan-400/10">
            Ho già un account
          </Link>
        </div>
        <p className="mt-4 text-sm text-[var(--muted)]">Nessuna carta di credito. Primo mezzo inserito in un minuto.</p>
        <div className="floaty relative mt-16 rounded-2xl border border-cyan-400/20 bg-[var(--surface)] p-3 shadow-2xl shadow-blue-900/30 backdrop-blur">
          <div className="rounded-xl bg-[var(--surface)] p-5">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-[var(--muted)]">Parco mezzi</p>
                <p className="text-sm font-semibold">Trasporti Rossi Srl</p>
              </div>
              <div className="flex gap-2">
                <span className="rounded-md border border-[var(--border)] px-2 py-1 text-xs text-[var(--muted)]">3 scadenze</span>
                <span className="rounded-md bg-cyan-400 px-2 py-1 text-xs font-medium text-neutral-950">+ Veicolo</span>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-3 rounded-lg border border-white/5 bg-[var(--surface)] px-3 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                <div className="flex-1">
                  <p className="text-sm font-semibold tracking-wide">GA 412 KP</p>
                  <p className="text-xs text-[var(--muted)]">Iveco Daily</p>
                </div>
                <div className="text-right text-xs">
                  <p className="text-[var(--muted)]">Assicurazione</p>
                  <p className="text-[var(--muted)]">tra 4 gg</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-lg border border-white/5 bg-[var(--surface)] px-3 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                <div className="flex-1">
                  <p className="text-sm font-semibold tracking-wide">FJ 903 RB</p>
                  <p className="text-xs text-[var(--muted)]">Fiat Ducato</p>
                </div>
                <div className="text-right text-xs">
                  <p className="text-[var(--muted)]">Revisione</p>
                  <p className="text-[var(--muted)]">tra 21 gg</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-lg border border-white/5 bg-[var(--surface)] px-3 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <div className="flex-1">
                  <p className="text-sm font-semibold tracking-wide">GH 118 ZT</p>
                  <p className="text-xs text-[var(--muted)]">Ford Transit</p>
                </div>
                <div className="text-right text-xs">
                  <p className="text-[var(--muted)]">Tagliando</p>
                  <p className="text-[var(--muted)]">tra 64 gg</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-cyan-400/15 bg-cyan-400/[0.04]">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 sm:grid-cols-3">
          <div><p className="text-3xl font-bold text-cyan-300">1</p><p className="mt-1 text-sm text-[var(--muted)]">dashboard per tutto il parco</p></div>
          <div><p className="text-3xl font-bold text-cyan-300">30/15/7</p><p className="mt-1 text-sm text-[var(--muted)]">giorni di preavviso sugli avvisi</p></div>
          <div><p className="text-3xl font-bold text-cyan-300">0</p><p className="mt-1 text-sm text-[var(--muted)]">fogli Excel da aggiornare</p></div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="max-w-2xl text-3xl font-bold tracking-tight">
          Le cose che oggi tieni a memoria, domani le tiene il software.
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {features.map((f) => (
            <div key={f.title} className="rounded-2xl border border-cyan-400/15 bg-gradient-to-b from-white/[0.06] to-transparent p-6 hover:border-cyan-400/50">
              <h3 className="font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-cyan-400/15 bg-cyan-400/[0.04] py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-3xl font-bold tracking-tight">Tre passi e sei operativo</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n}>
                <p className="font-mono text-sm text-cyan-400">{s.n}</p>
                <h3 className="mt-2 font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-[var(--muted)]">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-3xl font-bold tracking-tight">Prezzi senza sorprese</h2>
        <p className="mt-2 text-[var(--muted)]">Mensile, disdici quando vuoi.</p>
        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {plans.map((p) => (
            <div key={p.name} className={'relative rounded-2xl border p-6 ' + (p.highlight ? 'border-cyan-400/60 bg-gradient-to-b from-cyan-400/10 to-transparent' : 'border-[var(--border)] bg-[var(--surface)]')}>
              {p.highlight && (
                <span className="absolute -top-3 left-6 rounded-full bg-cyan-400 px-2.5 py-0.5 text-xs font-semibold text-neutral-950">Più scelto</span>
              )}
              <p className="text-sm font-medium text-[var(--muted)]">{p.name}</p>
              <p className="mt-2 text-4xl font-bold">{p.price}<span className="text-base font-normal text-[var(--muted)]"> EUR/mese</span></p>
              <p className="text-xs text-[var(--muted)]">{p.note}</p>
              <ul className="mt-5 space-y-2 text-sm text-[var(--muted)]">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2"><span className="text-cyan-400">+</span>{f}</li>
                ))}
              </ul>
              <Link href={'/signup?plan=' + p.slug} className={'mt-6 block rounded-lg px-4 py-2 text-center text-sm font-semibold ' + (p.highlight ? 'bg-cyan-400 text-neutral-950 hover:bg-cyan-300' : 'border border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface)]')}>
                Scegli {p.name}
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-gradient-to-br from-blue-600/25 via-indigo-600/10 to-transparent px-8 py-14 text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Quante scadenze stai gestendo a memoria?</h2>
          <p className="mx-auto mt-3 max-w-xl text-[var(--muted)]">Una multa o un mezzo fermo costano più di un anno di abbonamento.</p>
          <Link href="/signup" className="mt-8 inline-block rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3 font-semibold text-neutral-950 shadow-lg shadow-cyan-500/25 hover:brightness-110">Crea il tuo account</Link>
        </div>
      </section>

      <footer className="border-t border-[var(--border)] py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 text-sm text-[var(--muted)]">
          <span>FlottaZero</span>
          <div className="flex gap-6">
            <Link href="/guide" className="hover:text-[var(--text)]">Guide</Link>

            <CookiePrefs />
            <Link href="/privacy" className="hover:text-[var(--text)]">Privacy</Link>
            <Link href="/termini" className="hover:text-[var(--text)]">Termini</Link>
          </div>
          <div className="flex gap-6">
            <LangSwitch back="/en" />
            <Link href="/login" className="hover:text-[var(--text)]">Accedi</Link>
            <Link href="/signup" className="hover:text-[var(--text)]">Registrati</Link>
          </div>
        </div>
      </footer>
    </main>
  )
}
