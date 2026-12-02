'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { Resend } from 'resend'
import { requireCompany } from '@/utils/context'

export async function addMember(formData: FormData) {
  const { supabase, user, membership } = await requireCompany()
  const email = String(formData.get('email') ?? '').trim().toLowerCase()

  if (!email) redirect('/dashboard/team?error=' + encodeURIComponent('Inserisci una email'))

  const { data: existing } = await supabase.rpc('find_user_by_email', { p_email: email })

  if (existing) {
    const { error } = await supabase.rpc('add_company_member', {
      p_company_id: membership.company_id,
      p_email: email,
    })
    if (error) redirect('/dashboard/team?error=' + encodeURIComponent(error.message))
    revalidatePath('/dashboard/team')
    redirect('/dashboard/team?ok=' + encodeURIComponent('Persona aggiunta'))
  }

  const { data: inv, error } = await supabase
    .from('invitations')
    .upsert(
      { company_id: membership.company_id, email, invited_by: user.id },
      { onConflict: 'company_id,email' }
    )
    .select('token')
    .single()

  if (error) redirect('/dashboard/team?error=' + encodeURIComponent(error.message))

  const h = await headers()
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://' + (h.get('host') ?? 'localhost:3000')
  const link = origin + '/invito/' + inv!.token

  if (process.env.RESEND_API_KEY) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY)
      await resend.emails.send({
        from: process.env.REMINDER_FROM ?? 'FlottaZero <onboarding@resend.dev>',
        to: email,
        subject: 'Invito a FlottaZero',
        html:
          '<div style="font-family:Arial,sans-serif;line-height:1.6">' +
          '<h2 style="margin:0 0 12px">Ti hanno invitato su FlottaZero</h2>' +
          '<p>Accedi o crea un account con questa email per entrare nell&apos;azienda.</p>' +
          '<p><a href="' + link + '">Accetta l&apos;invito</a></p></div>',
      })
    } catch {}
  }

  revalidatePath('/dashboard/team')
  redirect('/dashboard/team?ok=' + encodeURIComponent('Invito creato per ' + email))
}

export async function removeInvitation(formData: FormData) {
  const { supabase, membership } = await requireCompany()
  const id = String(formData.get('id') ?? '')
  await supabase.from('invitations').delete().eq('id', id).eq('company_id', membership.company_id)
  revalidatePath('/dashboard/team')
  redirect('/dashboard/team')
}

export async function removeMember(formData: FormData) {
  const { supabase, membership } = await requireCompany()
  const userId = String(formData.get('user_id') ?? '')

  await supabase
    .from('company_members')
    .delete()
    .eq('company_id', membership.company_id)
    .eq('user_id', userId)

  revalidatePath('/dashboard/team')
  redirect('/dashboard/team')
}

export async function inviteMember(formData: FormData) {
  const { supabase, user, membership } = await requireCompany()
  if (membership.role !== 'admin') {
    redirect('/dashboard/team?error=' + encodeURIComponent('Solo il titolare può invitare'))
  }

  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  if (!email.includes('@')) redirect('/dashboard/team?error=' + encodeURIComponent('Inserisci una email valida'))

  const { data: existing } = await supabase.rpc('find_user_by_email', { p_email: email })
  if (existing) {
    const { error } = await supabase.rpc('add_company_member', {
      p_company_id: membership.company_id,
      p_email: email,
    })
    if (error) redirect('/dashboard/team?error=' + encodeURIComponent(error.message))
    revalidatePath('/dashboard/team')
    redirect('/dashboard/team?ok=aggiunto')
  }

  await supabase
    .from('company_invites')
    .delete()
    .eq('company_id', membership.company_id)
    .eq('email', email)
    .is('accepted_at', null)

  const { data: invite, error } = await supabase
    .from('company_invites')
    .insert({ company_id: membership.company_id, email, invited_by: user.id })
    .select('token')
    .single()

  if (error || !invite) redirect('/dashboard/team?error=' + encodeURIComponent(error?.message ?? 'Invito non creato'))

  const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
  const from = process.env.REMINDER_FROM ?? 'FlottaZero <onboarding@resend.dev>'
  const link = site + '/invito/' + invite.token

  if (process.env.RESEND_API_KEY) {
    const resend = new Resend(process.env.RESEND_API_KEY)
    const { error: sendError } = await resend.emails.send({
      from,
      to: email,
      subject: 'Invito a ' + (membership.companies?.name ?? 'FlottaZero'),
      html:
        '<div style="font-family:Arial,sans-serif;line-height:1.6">' +
        '<h2>Ti hanno invitato su FlottaZero</h2>' +
        '<p>' + (membership.companies?.name ?? "Un'azienda") + ' ti ha invitato a gestire il parco mezzi.</p>' +
        '<p><a href="' + link + '">Accetta l\'invito</a></p>' +
        '<p style="color:#666;font-size:13px">Se non hai un account lo crei in un minuto.</p>' +
        '</div>',
    })
    if (sendError) {
      redirect('/dashboard/team?error=' + encodeURIComponent('Invito creato, email non inviata: ' + sendError.message))
    }
  }

  revalidatePath('/dashboard/team')
  redirect('/dashboard/team?ok=invitato')
}

export async function revokeInvite(formData: FormData) {
  const { supabase, membership } = await requireCompany()
  const id = String(formData.get('id') ?? '')
  await supabase.from('company_invites').delete().eq('id', id).eq('company_id', membership.company_id)
  revalidatePath('/dashboard/team')
  redirect('/dashboard/team')
}
