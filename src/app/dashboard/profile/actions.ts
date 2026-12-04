'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { requireUser, requireCompany } from '@/utils/context'

export async function updateProfile(formData: FormData) {
  const { supabase, user } = await requireUser()
  const fullName = String(formData.get('full_name') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim().toLowerCase()

  if (email && email !== (user.email ?? '').toLowerCase()) {
    const h = await headers()
    const origin = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://' + (h.get('host') ?? 'localhost:3000')
    const { error: mailErr } = await supabase.auth.updateUser(
      { email },
      { emailRedirectTo: origin + '/auth/callback?next=/dashboard/profile' }
    )
    if (mailErr) redirect('/dashboard/profile?error=' + encodeURIComponent(mailErr.message))
  }

  const { error } = await supabase
    .from('profiles')
    .update({ full_name: fullName || null })
    .eq('id', user.id)

  if (error) redirect('/dashboard/profile?error=' + encodeURIComponent(error.message))

  revalidatePath('/dashboard/profile')
  redirect('/dashboard/profile?ok=' + encodeURIComponent(email && email !== (user.email ?? '').toLowerCase() ? 'Ti abbiamo inviato un link di conferma al nuovo indirizzo' : 'Nome aggiornato'))
}

export async function changePassword(formData: FormData) {
  const { supabase } = await requireUser()
  const password = String(formData.get('password') ?? '')

  if (password.length < 6) {
    redirect('/dashboard/profile?error=' + encodeURIComponent('La password deve avere almeno 6 caratteri'))
  }

  const { error } = await supabase.auth.updateUser({ password })

  if (error) redirect('/dashboard/profile?error=' + encodeURIComponent(error.message))

  redirect('/dashboard/profile?ok=' + encodeURIComponent('Password aggiornata'))
}

export async function uploadLogo(formData: FormData) {
  const { supabase, membership } = await requireCompany()
  if (membership.role !== 'admin') redirect('/dashboard/profile?error=' + encodeURIComponent('Solo il titolare può cambiare il logo'))

  const file = formData.get('logo') as File | null
  if (!file || file.size === 0) redirect('/dashboard/profile?error=' + encodeURIComponent('Seleziona un file'))
  if (file.size > 2 * 1024 * 1024) redirect('/dashboard/profile?error=' + encodeURIComponent('Logo troppo grande: massimo 2 MB'))

  const ext = (file.name.split('.').pop() || 'png').toLowerCase()
  if (!['png', 'jpg', 'jpeg', 'webp'].includes(ext)) redirect('/dashboard/profile?error=' + encodeURIComponent('Formato non ammesso: usa PNG, JPG o WEBP'))

  const path = membership.company_id + '/logo-' + crypto.randomUUID() + '.' + ext
  const { error: upErr } = await supabase.storage.from('loghi').upload(path, file, { contentType: file.type || 'image/png' })
  if (upErr) redirect('/dashboard/profile?error=' + encodeURIComponent(upErr.message))

  const { data: old } = await supabase.from('companies').select('logo_path').eq('id', membership.company_id).maybeSingle()
  const { error } = await supabase.from('companies').update({ logo_path: path }).eq('id', membership.company_id)

  if (error) {
    await supabase.storage.from('loghi').remove([path])
    redirect('/dashboard/profile?error=' + encodeURIComponent(error.message))
  }

  if (old?.logo_path) await supabase.storage.from('loghi').remove([old.logo_path])

  revalidatePath('/dashboard/profile')
  revalidatePath('/dashboard')
  redirect('/dashboard/profile?ok=' + encodeURIComponent('Logo aggiornato'))
}

export async function deleteLogo() {
  const { supabase, membership } = await requireCompany()
  if (membership.role !== 'admin') redirect('/dashboard/profile?error=' + encodeURIComponent('Solo il titolare può cambiare il logo'))

  const { data: old } = await supabase.from('companies').select('logo_path').eq('id', membership.company_id).maybeSingle()
  await supabase.from('companies').update({ logo_path: null }).eq('id', membership.company_id)
  if (old?.logo_path) await supabase.storage.from('loghi').remove([old.logo_path])

  revalidatePath('/dashboard/profile')
  revalidatePath('/dashboard')
  redirect('/dashboard/profile?ok=' + encodeURIComponent('Logo rimosso'))
}

export async function updateCompany(formData: FormData) {
  const { supabase, membership } = await requireCompany()
  if (membership.role !== 'admin') {
    redirect('/dashboard/profile?error=' + encodeURIComponent('Solo il titolare può modificare i dati azienda'))
  }

  const name = String(formData.get('name') ?? '').trim()
  if (!name) redirect('/dashboard/profile?error=' + encodeURIComponent('Inserisci la ragione sociale'))

  const { error } = await supabase
    .from('companies')
    .update({
      name,
      vat: String(formData.get('vat') ?? '').trim() || null,
      address: String(formData.get('address') ?? '').trim() || null,
      zip: String(formData.get('zip') ?? '').trim() || null,
      city: String(formData.get('city') ?? '').trim() || null,
      province: String(formData.get('province') ?? '').trim().toUpperCase() || null,
    })
    .eq('id', membership.company_id)

  if (error) redirect('/dashboard/profile?error=' + encodeURIComponent(error.message))

  revalidatePath('/dashboard/profile')
  redirect('/dashboard/profile?ok=' + encodeURIComponent('Dati azienda aggiornati'))
}
