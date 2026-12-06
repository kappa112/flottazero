import { getLocale } from '@/utils/i18n'
import { setLocale } from '@/utils/lang-actions'

export default async function LangSwitch({ back }: { back: string }) {
  const locale = await getLocale()
  const other = locale === 'en' ? 'it' : 'en'

  return (
    <form action={setLocale}>
      <input type="hidden" name="lang" value={other} />
      <input type="hidden" name="back" value={back} />
      <button type="submit" className="text-xs uppercase text-[var(--muted)] hover:text-[var(--text)]">
        {other}
      </button>
    </form>
  )
}