import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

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

    const admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } }
    )

    const cutoff = new Date(Date.now() - 365 * 86400000).toISOString()
    const docs = new Map<string, string>()

    const { data: oldDocs } = await admin
      .from('documents')
      .select('id, file_path')
      .lt('deleted_at', cutoff)
      .limit(500)

    for (const d of oldDocs ?? []) docs.set(d.id, d.file_path)

    const { data: deadVehicles } = await admin
      .from('vehicles')
      .select('id')
      .lt('deleted_at', cutoff)
      .limit(500)

    const vids = (deadVehicles ?? []).map((v) => v.id)

    if (vids.length) {
      const { data: vDocs } = await admin
        .from('documents')
        .select('id, file_path')
        .in('vehicle_id', vids)
        .limit(500)

      for (const d of vDocs ?? []) docs.set(d.id, d.file_path)
    }    const paths = Array.from(docs.values()).filter(Boolean)

    for (let i = 0; i < paths.length; i += 100) {
      await admin.storage.from('documenti').remove(paths.slice(i, i + 100))
    }

    if (docs.size) {
      await admin.from('documents').delete().in('id', Array.from(docs.keys()))
    }

    const { count: logCount } = await admin
      .from('activity_log')
      .delete({ count: 'exact' })
      .lt('created_at', cutoff)

    const { count: reminderCount } = await admin
      .from('reminders_log')
      .delete({ count: 'exact' })
      .lt('created_at', cutoff)

    return NextResponse.json({
      documenti: docs.size,
      log: logCount ?? 0,
      promemoria: reminderCount ?? 0,
    })
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Errore' },
      { status: 500 }
    )
  }
}