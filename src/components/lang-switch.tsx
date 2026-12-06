import { getLocale } from '@/utils/i18n'
import { setLocale } from '@/utils/lang-actions'

const IT = (
  <svg viewBox="0 0 3 2" width={22} height={15} aria-hidden="true" className="rounded-[3px] ring-1 ring-black/25">
    <rect width="1" height="2" fill="#009246" />
    <rect x="1" width="1" height="2" fill="#ffffff" />
    <rect x="2" width="1" height="2" fill="#ce2b37" />
  </svg>
)

const EN = (
  <svg viewBox="0 0 60 30" width={22} height={15} aria-hidden="true" className="rounded-[3px] ring-1 ring-black/25">
    <clipPath id="uj">
      <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
    </clipPath>
    <rect width="60" height="30" fill="#012169" />
    <path d="M0,0 L60,30 M60,0 L0,30" stroke="#ffffff" strokeWidth="6" />
    <path d="M0,0 L60,30 M60,0 L0,30" clipPath="url(#uj)" stroke="#C8102E" strokeWidth="4" />
    <path d="M30,0 v30 M0,15 h60" stroke="#ffffff" strokeWidth="10" />
    <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
  </svg>
)
export default async function LangSwitch({ back }: { back: string }) {
  const locale = await getLocale()
  const other = locale === 'en' ? 'it' : 'en'

  return (
    <form action={setLocale} className="flex items-center">
      <input type="hidden" name="lang" value={other} />
      <input type="hidden" name="back" value={back} />
      <button
        type="submit"
        title={other === 'en' ? 'English' : 'Italiano'}
        aria-label={other === 'en' ? 'English' : 'Italiano'}
        className="opacity-80 transition hover:opacity-100"
      >
        {other === 'en' ? EN : IT}
      </button>
    </form>
  )
}