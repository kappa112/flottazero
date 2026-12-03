import Link from 'next/link'

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; next?: string }>
}) {
  const { email, next } = await searchParams

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-[var(--text)] p-6">
      <div className="w-full max-w-sm rounded-xl bg-[var(--surface)] p-8 text-center shadow">
        <h1 className="text-2xl font-bold text-[var(--text)]">Controlla la posta</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Abbiamo inviato un link di conferma{email ? ' a ' + email : ''}. Aprilo per attivare
          l&apos;account, poi torni qui.
        </p>
        <p className="mt-4 text-xs text-[var(--muted)]">
          Se non arriva in qualche minuto, guarda nello spam.
        </p>
        <Link href={'/login?next=' + encodeURIComponent(next ?? '')} className="mt-6 inline-block text-sm font-medium text-blue-600">
          Vai al login
        </Link>
      </div>
    </main>
  )
}