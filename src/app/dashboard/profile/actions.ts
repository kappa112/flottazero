'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { requireUser, requireCompany } from '@/utils/context'
import { createAdminClient } from '@/utils/supabase/admin'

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
  if (!['png', 'jpg', 'jpeg'].includes(ext)) redirect('/dashboard/profile?error=' + encodeURIComponent('Formato non ammesso: usa PNG o JPG'))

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


export async function deleteAccount() {
  const { supabase, user } = await requireUser()
  const admin = createAdminClient()

  const { data: memberships } = await admin
    .from('company_members')
    .select('company_id, role')
    .eq('user_id', user.id)

  for (const m of memberships ?? []) {
    const { count } = await admin
      .from('company_members')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', m.company_id)

    const others = (count ?? 0) - 1

    if (others <= 0) {
      const { data: vehicles } = await admin
        .from('vehicles')
        .select('id')
        .eq('company_id', m.company_id)

      const ids = (vehicles ?? []).map((v) => v.id)
      if (ids.length) {
        const { data: docs } = await admin
          .from('documents')
          .select('file_path')
          .in('vehicle_id', ids)
        const paths = (docs ?? []).map((d) => d.file_path).filter(Boolean)
        if (paths.length) await admin.storage.from('documenti').remove(paths)
      }

      const { data: company } = await admin
        .from('companies')
        .select('logo_path')
        .eq('id', m.company_id)
        .maybeSingle()
      if (company?.logo_path) await admin.storage.from('loghi').remove([company.logo_path])

      await admin.from('companies').delete().eq('id', m.company_id)
      continue
    }

    if (m.role === 'admin') {
      const { count: adminCount } = await admin
        .from('company_members')
        .select('id', { count: 'exact', head: true })
        .eq('company_id', m.company_id)
        .eq('role', 'admin')
        .neq('user_id', user.id)

      if ((adminCount ?? 0) === 0) {
        const { data: next } = await admin
          .from('company_members')
          .select('user_id')
          .eq('company_id', m.company_id)
          .neq('user_id', user.id)
          .order('created_at', { ascending: true })
          .limit(1)
          .maybeSingle()

        if (next?.user_id) {
          await admin
            .from('company_members')
            .update({ role: 'admin' })
            .eq('company_id', m.company_id)
            .eq('user_id', next.user_id)
        }
      }
    }

    await admin
      .from('company_members')
      .delete()
      .eq('company_id', m.company_id)
      .eq('user_id', user.id)
  }

  await admin.from('profiles').delete().eq('id', user.id)
  await supabase.auth.signOut()
  await admin.auth.admin.deleteUser(user.id)
  redirect('/?account=eliminato')
}
export async function savePushSubscription(formData: FormData) {
  const { supabase, user } = await requireUser()
  const raw = String(formData.get('subscription') ?? '')

  let sub: { endpoint?: string; keys?: { p256dh?: string; auth?: string } }
  try {
    sub = JSON.parse(raw)
  } catch {
    redirect('/dashboard/profile?error=' + encodeURIComponent('Sottoscrizione non valida'))
  }

  if (!sub.endpoint || !sub.keys?.p256dh || !sub.keys?.auth) {
    redirect('/dashboard/profile?error=' + encodeURIComponent('Sottoscrizione incompleta'))
  }

  const { error } = await supabase.from('push_subscriptions').upsert(
    {
      user_id: user.id,
      endpoint: sub.endpoint,
      p256dh: sub.keys.p256dh,
      auth: sub.keys.auth,
    },
    { onConflict: 'endpoint' }
  )

  if (error) redirect('/dashboard/profile?error=' + encodeURIComponent(error.message))

  revalidatePath('/dashboard/profile')
  redirect('/dashboard/profile?ok=' + encodeURIComponent('Notifiche attivate'))
}

export async function removePushSubscription(formData: FormData) {
  const { supabase, user } = await requireUser()
  const endpoint = String(formData.get('endpoint') ?? '')

  await supabase.from('push_subscriptions').delete().eq('user_id', user.id).eq('endpoint', endpoint)

  revalidatePath('/dashboard/profile')
  redirect('/dashboard/profile?ok=' + encodeURIComponent('Notifiche disattivate'))
}