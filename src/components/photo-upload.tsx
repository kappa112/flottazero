'use client'

import { useRef } from 'react'
import { uploadPhoto } from '@/app/dashboard/vehicles/[id]/actions'

export default function PhotoUpload({ vehicleId, hasPhoto, en }: { vehicleId: string; hasPhoto: boolean; en?: boolean }) {
  const input = useRef<HTMLInputElement>(null)

  return (
    <form action={uploadPhoto}>
      <input type="hidden" name="vehicle_id" value={vehicleId} />
      <input
        ref={input}
        name="photo"
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) e.currentTarget.form?.requestSubmit()
        }}
      />
      <button
        type="button"
        onClick={() => input.current?.click()}
        className="rounded-lg border border-cyan-400/40 px-2.5 py-1 text-xs font-medium text-cyan-500 hover:bg-cyan-400/10"
      >
        {hasPhoto ? (en ? 'Change photo' : 'Cambia foto') : en ? 'Upload photo' : 'Carica foto'}
      </button>
    </form>
  )
}