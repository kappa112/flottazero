import Link from 'next/link'
import { getLocale, pick } from '@/utils/i18n'
import LangSwitch from '@/components/lang-switch'

export const metadata = { title: 'Cookie - FlottaZero' }

export default async function CookiePage() {
  const locale = await getLocale()
  const t = (it: string, en: string) => pick(locale, it, en)

  return (
    <main className="min-h-screen bg-[var(--bg)] px-6 py-16 text-[var(--text)]">
      <div className="mx-auto max-w-2xl space-y-6 text-sm leading-relaxed">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-[var(--muted)]">
            &larr; FlottaZero
          </Link>
          <LangSwitch back="/cookie" />
        </div>

        <h1 className="text-2xl font-bold text-[var(--text)]">Cookie</h1>
        <p className="text-[var(--muted)]">
          {t('Ultimo aggiornamento: 4 dicembre 2026', 'Last updated: 4 December 2026')}
        </p>

        <p>
          {t(
            'FlottaZero usa cookie e memoria locale del browser. I cookie tecnici servono al funzionamento e non richiedono consenso; quelli di misurazione si attivano solo se li accetti.',
            'FlottaZero uses cookies and browser local storage. Technical cookies are needed for operation and require no consent; measurement cookies activate only if you accept them.'
          )}
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">{t('Cookie tecnici', 'Technical cookies')}</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>sb-*</strong> —{' '}
            {t(
              'cookie di sessione di Supabase, tiene l accesso attivo. Durata: fino alla chiusura della sessione o alla scadenza del token.',
              'Supabase session cookies, keeping you signed in. Duration: until the session ends or the token expires.'
            )}
          </li>
          <li>
            <strong>cookie-consent</strong> —{' '}
            {t(
              'memoria locale, salva la scelta fatta sul banner. Durata: fino alla cancellazione dal browser.',
              'local storage, stores the choice made on the banner. Duration: until cleared in the browser.'
            )}
          </li>
          <li>
            {t(
              'cache locale — memoria locale dell applicazione, permette l uso offline della PWA.',
              'local cache — application local storage, enabling offline use of the PWA.'
            )}
          </li>
        </ul>

        <h2 className="pt-4 font-semibold text-[var(--text)]">{t('Cookie di misurazione', 'Measurement cookies')}</h2>
        <p>
          {t(
            'Con il consenso viene caricato il pixel di Meta, che installa i cookie _fbp e _fbc per misurare le campagne. Durata: 90 giorni. Il pixel non viene caricato se scegli «solo necessari».',
            'With consent the Meta pixel is loaded, setting the _fbp and _fbc cookies to measure campaigns. Duration: 90 days. The pixel is not loaded if you choose "necessary only".'
          )}
        </p>

        <h2 className="pt-4 font-semibold text-[var(--text)]">{t('Cambiare scelta', 'Change your choice')}</h2>
        <p>
          {t(
            'Puoi riaprire il banner dal link Cookie nel fondo di ogni pagina e scegliere di nuovo. Puoi anche cancellare i cookie dalle impostazioni del browser.',
            'You can reopen the banner from the Cookie link in the footer of every page and choose again. You can also clear cookies from your browser settings.'
          )}
        </p>

        <p>
          {t('Per il trattamento dei dati personali vedi l', 'For personal data processing see the')}{' '}
          <Link href="/privacy" className="text-cyan-500">
            {t('informativa privacy', 'privacy notice')}
          </Link>
          .
        </p>
      </div>
    </main>
  )
}