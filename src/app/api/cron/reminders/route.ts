import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'
import { sendPush } from '@/utils/push'

export const dynamic = 'force-dynamic'

const OFFSETS = [30, 15, 7, 0]

function isoDate(d: Date) {
  return d.toISOString().slice(0, 10)
}

export async function GET(request: NextRequest) {
  try {
    const secret =
      request.headers.get('x-cron-secret') ?? request.nextUrl.searchParams.get('secret')

    const bearer = request.headers.get('authorization')
    const authorized =
      Boolean(process.env.CRON_SECRET) &&
      (secret === process.env.CRON_SECRET || bearer === 'Bearer ' + process.env.CRON_SECRET)

    if (!authorized) {
      return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 })
    }

    if (!process.env.RESEND_API_KEY) {
      return NextResponse.json({ error: 'RESEND_API_KEY mancante' }, { status: 500 })
    }

    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ error: 'SUPABASE_SERVICE_ROLE_KEY mancante' }, { status: 500 })
    }

    const resend = new Resend(process.env.RESEND_API_KEY)
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false } }
    )

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const targets = OFFSETS.map((offset) => {
      const d = new Date(today)
      d.setDate(d.getDate() + offset)
      return { offset, date: isoDate(d) }
    })

    const offsetByDate = new Map(targets.map((t) => [t.date, t.offset]))

    const { data: deadlines, error } = await supabase
      .from('deadlines')
      .select('id, kind, due_date, vehicles!inner(id, plate, make, model, company_id, assigned_to, deleted_at)')
      .eq('status', 'attiva')
      .is('vehicles.deleted_at', null)
      .in('due_date', targets.map((t) => t.date))

    if (error) {
      return NextResponse.json({ error: 'query: ' + error.message }, { status: 500 })
    }
    const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
    const from = process.env.REMINDER_FROM ?? 'FlottaZero <noreply@send.flottazero.it>'

    let sent = 0
    let skipped = 0
    let pushed = 0
    const failures: string[] = []
    const pushErrors: string[] = []

    for (const deadline of deadlines ?? []) {
      const vehicle = deadline.vehicles as any
      const offset = offsetByDate.get(deadline.due_date)
      if (!vehicle || offset === undefined) continue

      const { data: already } = await supabase
        .from('reminders_log')
        .select('id')
        .eq('deadline_id', deadline.id)
        .eq('offset_days', offset)
        .maybeSingle()

      if (already) {
        skipped++
        continue
      }

      const { data: memberRows } = await supabase
        .from('company_members')
        .select('user_id, role')
        .eq('company_id', vehicle.company_id)

      const ids = (memberRows ?? [])
        .filter((m) => m.role === 'admin' || m.user_id === vehicle.assigned_to)        .map((m) => m.user_id)
      if (ids.length) {
        const label2 = [vehicle.make, vehicle.model].filter(Boolean).join(' ')
        const when2 = offset === 0 ? 'oggi' : 'tra ' + offset + ' giorni'
        pushed += await sendPush(supabase, ids, {
          title: 'Scadenza in arrivo',
          body:
            'Il mezzo ' +
            vehicle.plate +
            (label2 ? ' (' + label2 + ')' : '') +
            ' ha la scadenza ' +
            deadline.kind +
            ' ' +
            when2,
          url: '/dashboard/vehicles/' + vehicle.id,
        }, pushErrors)
      }


      const { data: profiles } = ids.length
        ? await supabase.from('profiles').select('email').in('id', ids)
        : { data: [] as { email: string | null }[] }

      const emails = (profiles ?? [])
        .map((p) => p.email)
        .filter((e): e is string => Boolean(e))

      if (emails.length === 0) {
        skipped++
        continue
      }

      const label = [vehicle.make, vehicle.model].filter(Boolean).join(' ')
      const when = offset === 0 ? 'oggi' : 'tra ' + offset + ' giorni'

      const html =
        '<div style="font-family:Arial,sans-serif;line-height:1.6">' +
        '<h2 style="margin:0 0 12px">Scadenza in arrivo</h2>' +
        '<p>Il mezzo <strong>' + vehicle.plate + '</strong>' +
        (label ? ' (' + label + ')' : '') + ' ha la scadenza <strong>' +
        deadline.kind + '</strong> ' + when + '.</p>' +
        '<p><a href="' + site + '/dashboard/vehicles/' + vehicle.id + '">Apri la scheda del mezzo</a></p>' +
        '</div>'

      let delivered = 0

      for (const to of emails) {
        const { error: sendError } = await resend.emails.send({
          from,
        replyTo: 'privacy@flottazero.it',
          to,
          subject: 'Scadenza ' + deadline.kind + ' - ' + vehicle.plate,
          html,
        })

        if (sendError) {
          failures.push(to + ': ' + sendError.message)
        } else {
          delivered++
        }
      }

      if (delivered === 0) {
        skipped++
        continue
      }

      await supabase
        .from('reminders_log')
        .insert({ deadline_id: deadline.id, offset_days: offset })

      sent++
    }

    // prove in scadenza
    const nowIso = new Date().toISOString()
    const warnBefore = new Date(Date.now() + 3 * 86400000).toISOString()

    const { data: endingTrials } = await supabase
      .from('companies')
      .select('id, name, plan, trial_ends_at')
      .eq('subscription_status', 'trialing')
      .not('trial_ends_at', 'is', null)
      .lte('trial_ends_at', warnBefore)

    let downgraded = 0

    for (const c of endingTrials ?? []) {
      if (c.trial_ends_at <= nowIso) {
        await supabase
          .from('companies')
          .update({ plan: 'privato', subscription_status: 'expired' })
          .eq('id', c.id)
          .eq('subscription_status', 'trialing')
        downgraded++
        continue
      }

      const { data: already } = await supabase
        .from('activity_log')
        .select('id')
        .eq('company_id', c.id)
        .eq('entity', 'trial_warning')
        .gte('created_at', new Date(Date.now() - 7 * 86400000).toISOString())
        .maybeSingle()

      if (already) continue

      const { data: admins } = await supabase
        .from('company_members')
        .select('user_id')
        .eq('company_id', c.id)
        .eq('role', 'admin')

      const ids = (admins ?? []).map((a) => a.user_id)
      const { data: profs } = ids.length
        ? await supabase.from('profiles').select('email').in('id', ids)
        : { data: [] as { email: string | null }[] }

      const days = Math.max(1, Math.ceil((new Date(c.trial_ends_at).getTime() - Date.now()) / 86400000))

      for (const p of profs ?? []) {
        if (!p.email) continue
        await resend.emails.send({
          from,
        replyTo: 'privacy@flottazero.it',
          to: p.email,
          subject: 'La prova di ' + c.name + ' scade tra ' + days + ' giorni',
          html:
            '<div style="font-family:Arial,sans-serif;line-height:1.6">' +
            '<h2 style="margin:0 0 12px">La prova sta per finire</h2>' +
            '<p>Il piano ' + c.plan + ' di ' + c.name + ' scade tra ' + days + ' giorni. Se non attivi l abbonamento si torna al piano Privato: i mezzi oltre il limite restano, ma non se ne possono aggiungere altri.</p>' +
            '<p><a href="' + site + '/dashboard/plan">Attiva l abbonamento</a></p>' +
            '</div>',
        })
      }

      await supabase.from('activity_log').insert({
        company_id: c.id,
        entity: 'trial_warning',
        detail: 'avviso scadenza prova',
      })
    }
    return NextResponse.json({ sent,
      pushed, skipped, totale: deadlines?.length ?? 0, failures, pushErrors,
      vapid: Boolean(process.env.VAPID_PRIVATE_KEY && process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_SUBJECT),
      downgraded })
  } catch (e: any) {
    return NextResponse.json({ error: 'eccezione: ' + (e?.message ?? String(e)) }, { status: 500 })
  }
}

