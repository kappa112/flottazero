import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#08090b] px-6 text-center text-neutral-100">
      <p className="font-mono text-sm text-cyan-400">404</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight">Questa pagina non esiste</h1>
      <p className="mt-2 max-w-md text-neutral-400">
        Il link può essere vecchio oppure il mezzo è stato eliminato.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/dashboard" className="rounded-xl bg-white px-5 py-2.5 font-semibold text-neutral-950 hover:bg-neutral-200">
          Vai alla dashboard
        </Link>
        <Link href="/" className="rounded-xl border border-white/15 px-5 py-2.5 font-medium text-neutral-200 hover:bg-white/5">
          Home
        </Link>
      </div>
    </main>
  )
}