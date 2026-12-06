import { cookies } from 'next/headers'

export type Locale = 'it' | 'en'

export async function getLocale(): Promise<Locale> {
  const store = await cookies()
  return store.get('lang')?.value === 'en' ? 'en' : 'it'
}

export function pick<T>(locale: Locale, it: T, en: T): T {
  return locale === 'en' ? en : it
}