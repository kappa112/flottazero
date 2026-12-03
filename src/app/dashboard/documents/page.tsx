import Link from 'next/link'
import { requireCompany } from '@/utils/context'
import { deleteDocument } from '@/app/dashboard/vehicles/[id]/actions'
import SelectMenu from '@/components/select-menu'

type Doc = {
  id: string
  kind: string
  file_name: string | null
  file_path: string
  uploaded_by: string | null
  created_at: string
  vehicles: { id: string; plate: string } | null
}

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ vehicle?: string; q?: string }>
}) {
  const { supabase, user, membership } = await requireCompany()
  const isAdmin = membership.role === 'admin'
  const { vehicle, q: search = '' } = await searchParams
  const term = search.trim().replace(/,/g, ' ')

  let vq = supabase
    .from('vehicles')
    .select('id, plate')
    .eq('company_id', membership.company_id)
    .is('deleted_at', null)
    .order('plate')
  if (!isAdmin) vq = vq.eq('assigned_to', user.id)
  const { data: vehicleList } = await vq

  let q = supabase
    .from('documents')
    .select('id, kind, file_name, file_path, uploaded_by, created_at, vehicles!inner(id, plate, company_id, assigned_to)')
    .eq('vehicles.company_id', membership.company_id)
    .is('vehicles.deleted_at', null)
    .order('created_at', { ascending: false })

  if (!isAdmin) q = q.eq('vehicles.assigned_to', user.id)
  if (vehicle) q = q.eq('vehicles.id', vehicle)
  if (term) q = q.or('file_name.ilike.%' + term + '%,kind.ilike.%' + term + '%')

  const { data, error } = await q
  const docs = (data ?? []) as unknown as Doc[]

  const withUrl = await Promise.all(
    docs.map(async (d) => {
      const { data: signed } = await supabase.storage.from('documenti').createSignedUrl(d.file_path, 3600)
      return { ...d, url: signed?.signedUrl ?? null }
    })
  )

  return (
    <main className="min-h-screen bg-[var(--bg)] p-6 text-[var(--text)]">
      <div className="mx-auto max-w-3xl">
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]">
          &larr; Torna alla dashboard
        </Link>

        <h1 className="mt-4 text-xl font-bold text-cyan-500">Documenti</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {isAdmin ? 'Tutti i documenti del parco mezzi.' : 'I documenti dei mezzi assegnati a te.'}
        </p>

        <form method="get" className="mt-4 flex flex-wrap items-center gap-3">
          <input
            name="q"
            type="search"
            defaultValue={search}
            placeholder="Cerca nome o tipo"
            className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
          />
          <SelectMenu
            name="vehicle"
            defaultValue={vehicle ?? ''}
            options={[
              { value: '', label: 'Tutti i mezzi' },
              ...(vehicleList ?? []).map((v) => ({ value: v.id, label: v.plate })),
            ]}
          />
          <button type="submit" className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm text-[var(--text)] hover:bg-[var(--surface)]">
            Filtra
          </button>
          {(vehicle || term) && (
            <Link href="/dashboard/documents" className="text-xs text-[var(--muted)] underline">
              Azzera
            </Link>
          )}
        </form>

        {error && (
          <p className="mt-4 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">
            {error.message}
          </p>
        )}

        {withUrl.length === 0 ? (
          <p className="mt-6 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 text-center text-[var(--muted)]">
            {term || vehicle ? 'Nessun documento corrisponde al filtro.' : 'Nessun documento caricato.'}
          </p>
        ) : (
          <ul className="mt-6 divide-y divide-[var(--border)] overflow-hidden border-t-2 border-t-cyan-400/70 rounded-xl border border-[var(--border)] bg-[var(--surface)]">
            {withUrl.map((d) => (
              <li key={d.id} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{d.file_name ?? 'Documento'}</p>
                  <p className="text-xs text-[var(--muted)]">
                    <span className="capitalize">{d.kind}</span>
                    {d.vehicles ? (
                      <>
                        {' - '}
                        <Link href={'/dashboard/vehicles/' + d.vehicles.id} className="underline">
                          {d.vehicles.plate}
                        </Link>
                      </>
                    ) : null}
                    {' - '}
                    {new Date(d.created_at).toLocaleDateString('it-IT')}
                  </p>
                </div>
                {d.url && (
                  <a
                    href={d.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-cyan-400/40 px-2.5 py-1 text-xs font-medium text-cyan-500 hover:bg-cyan-400/10"
                  >
                    Apri
                  </a>
                )}
                {(isAdmin || d.uploaded_by === user.id) && (
                <form action={deleteDocument}>
                  <input type="hidden" name="id" value={d.id} />
                  <input type="hidden" name="path" value={d.file_path} />
                  <input type="hidden" name="vehicle_id" value={d.vehicles?.id ?? ''} />
                  <input type="hidden" name="back" value="/dashboard/documents" />
                  <button type="submit" className="rounded-lg border border-red-400/30 px-2.5 py-1 text-xs text-red-400 hover:bg-red-400/10">
                    Elimina
                  </button>
                </form>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}