import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.flottazero.it'
const DAY = 86400000

type Step = { key: string; day: number; subject: string; body: string }

function wrap(text: string) {
  return '<div style="font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;color:#111">' +
    text +
    '<p style="margin-top:28px"><a href="' + BASE + '/dashboard" style="background:#22d3ee;color:#08131a;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:700">Apri FlottaZero</a></p>' +
    '<p style="margin-top:28px;font-size:12px;color:#777">FlottaZero - gestione scadenze, documenti e spese del parco mezzi.</p></div>'
}

const STEPS: Step[] = [
  {
    key: 'd1',
    day: 1,
    subject: 'I primi tre passi per non perdere più una scadenza',
    body: wrap(
      '<p>Ciao,</p><p>il modo più rapido per rendere utile FlottaZero è questo:</p>' +
        '<ol><li>Inserisci i mezzi, anche solo quelli con scadenze vicine.</li>' +
        '<li>Carica polizze e libretti nella scheda del mezzo.</li>' +
        '<li>Imposta le scadenze: gli avvisi partono a 30, 15 e 7 giorni.</li></ol>' +
        '<p>Dieci minuti oggi e il resto lo fa l applicazione.</p>'
    ),
  },
  {
    key: 'd7',
    day: 7,
    subject: 'Quanto ti costa un mezzo fermo?',
    body: wrap(
      '<p>Ciao,</p><p>una scadenza saltata costa più di un anno di abbonamento: sanzione, mezzo fermo, cliente perso.</p>' +
        '<p>Se non l hai ancora fatto, imposta le scadenze dei prossimi 60 giorni. Da oggi FlottaZero te le ricorda anche via email e notifica.</p>'
    ),
  },
  {
    key: 'd12',
    day: 12,
    subject: 'Mancano due giorni alla fine della prova',
    body: wrap(
      '<p>Ciao,</p><p>la prova gratuita sta per finire. Se FlottaZero ti è servito, scegli un piano e i dati restano dove sono, senza interruzioni.</p>' +
        '<p>Il piano Azienda include export PDF delle spese e utenti illimitati.</p>'
    ),
  },
  {
    key: 'd14',
    day: 14,
    subject: 'La prova è finita: come proseguire',
    body: wrap(
      '<p>Ciao,</p><p>la prova gratuita è terminata. I tuoi dati sono ancora tutti lì: per continuare a usare scadenze, documenti e spese basta attivare un piano.</p>' +
        '<p>Se qualcosa non ti ha convinto, rispondi a questa email: leggo personalmente.</p>'
    ),
  },
]
async function handle(req: Request) {
  const secret = process.env.CRON_SECRET
  const auth = req.headers.get('authorization') ?? ''
  if (!secret || auth !== 'Bearer ' + secret) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }
  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json({ error: 'RESEND_API_KEY mancante' }, { status: 500 })
  }

  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''
  )
  const resend = new Resend(process.env.RESEND_API_KEY)
  const from = process.env.REMINDER_FROM ?? 'FlottaZero <noreply@send.flottazero.it>'

  const { data: companies } = await admin
    .from('companies')
    .select('id, name, trial_ends_at')
    .eq('subscription_status', 'trialing')
    .not('trial_ends_at', 'is', null)

  let sent = 0
  const errors: string[] = []

  for (const c of companies ?? []) {
    const daysLeft = Math.ceil((new Date(c.trial_ends_at as string).getTime() - Date.now()) / DAY)
    const elapsed = 14 - daysLeft

    const { data: done, error: readErr } = await admin
      .from('trial_email_log')
      .select('step')
      .eq('company_id', c.id)
    if (readErr) errors.push('read: ' + readErr.message)
    const doneSet = new Set((done ?? []).map((d) => d.step as string))

    for (const step of STEPS) {
      if (elapsed < step.day || doneSet.has(step.key)) continue

      const { data: member } = await admin
        .from('company_members')
        .select('user_id')
        .eq('company_id', c.id)
        .eq('role', 'admin')
        .limit(1)
        .maybeSingle()

      if (!member?.user_id) continue

      const { data: u } = await admin.auth.admin.getUserById(member.user_id as string)
      const email = u?.user?.email
      if (!email) continue

      const { error } = await resend.emails.send({
        from,
        replyTo: 'privacy@flottazero.it',
        to: email,
        subject: step.subject,
        html: step.body,
      })

      if (error) {
        errors.push(step.key + ': ' + error.message)
        continue
      }

      await admin.from('trial_email_log').insert({ company_id: c.id, step: step.key })
      sent++
    }
  }

  return NextResponse.json({ sent, errors })
}

export async function GET(req: Request) {
  return handle(req)
}

export async function POST(req: Request) {
  return handle(req)
}