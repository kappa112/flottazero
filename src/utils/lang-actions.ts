'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function setLocale(formData: FormData) {
  const lang = String(formData.get('lang') ?? 'it') === 'en' ? 'en' : 'it'
  const back = String(formData.get('back') ?? '/')

  const store = await cookies()
  store.set('lang', lang, { path: '/', maxAge: 31536000 })

  redirect(back)
}