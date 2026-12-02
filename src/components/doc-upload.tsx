'use client'

import { useRef, useState } from 'react'
import { uploadDocument } from '@/app/dashboard/vehicles/[id]/actions'
import SelectMenu from '@/components/select-menu'

export default function DocUpload({ vehicleId }: { vehicleId: string }) {
  const input = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')

  return (
    <form action={uploadDocument} className="mt-4 space-y-3 border-t border-[var(--border)] pt-4">
      <input type="hidden" name="vehicle_id" value={vehicleId} />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-[var(--muted)]">Tipo</label>
          <div className="mt-1">
            <SelectMenu
              name="kind"
              defaultValue="assicurazione"
              className="w-full justify-between"
              options={[
                { value: 'assicurazione', label: 'Assicurazione' },
                { value: 'libretto', label: 'Libretto' },
                { value: 'revisione', label: 'Revisione' },
                { value: 'fattura', label: 'Fattura' },
                { value: 'altro', label: 'Altro' },
              ]}
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-[var(--muted)]">File (PDF o foto, max 10 MB)</label>
          <input
            ref={input}
            name="file"
            type="file"
            accept="application/pdf,image/*"
            className="hidden"
            onChange={(e) => setName(e.target.files?.[0]?.name ?? '')}
          />
          <div className="mt-1 flex items-center gap-2">
            <button
              type="button"
              onClick={() => input.current?.click()}
              className="shrink-0 rounded-lg border border-cyan-400/40 px-2.5 py-1 text-xs font-medium text-cyan-500 hover:bg-cyan-400/10"
            >
              Scegli file
            </button>
            <span className="truncate text-xs text-[var(--muted)]">{name || 'Nessun file'}</span>
          </div>
        </div>
      </div>
      <button
        type="submit"
        className={
          name
            ? 'w-full rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-sm font-semibold text-neutral-950 hover:brightness-110'
            : 'w-full rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface)]'
        }
      >
        Carica documento
      </button>
    </form>
  )
}