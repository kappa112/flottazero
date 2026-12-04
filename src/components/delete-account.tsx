'use client'

import { deleteAccount } from '@/app/dashboard/profile/actions'

export default function DeleteAccount() {
  return (
    <form
      action={deleteAccount}
      onSubmit={(e) => {
        const msg =
          'Eliminare definitivamente l account? Se sei l unico membro, vengono cancellati anche azienda, mezzi, spese e documenti.'
        if (!window.confirm(msg)) e.preventDefault()
      }}
    >
      <button
        type="submit"
        className="rounded-lg border border-red-400/40 bg-red-400/10 px-5 py-2.5 text-sm font-semibold text-red-300 hover:bg-red-400/20"
      >
        Elimina account
      </button>
    </form>
  )
}