'use client'

export default function LogoUpload({
  hasLogo,
  upload,
  remove,
  en,
}: {
  hasLogo: boolean
  upload: (formData: FormData) => void
  remove: (formData: FormData) => void
  en?: boolean
}) {
  return (
    <form action={upload} className="mt-2 flex items-center gap-3 text-xs">
      <label className="cursor-pointer rounded-lg border border-[var(--border)] px-2.5 py-1 text-[var(--muted)] hover:text-[var(--text)]">
        {hasLogo ? (en ? 'Change logo' : 'Cambia logo') : en ? 'Upload logo' : 'Carica logo'}
        <input
          type="file"
          name="logo"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => e.currentTarget.form?.requestSubmit()}
        />
      </label>
      {hasLogo && (
        <button formAction={remove} className="text-red-400">{en ? 'Remove' : 'Rimuovi'}</button>
      )}
    </form>
  )
}