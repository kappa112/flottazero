'use server'

import { redirect } from 'next/navigation'
import { requireCompany } from '@/utils/context'
import { logActivity } from '@/utils/activity'

export async function createVehicle(formData: FormData) {
  const { supabase, user, membership } = await requireCompany()

  const plate = String(formData.get('plate') ?? '').trim().toUpperCase()
  if (!plate) {
    redirect('/dashboard/vehicles/new?error=' + encodeURIComponent('Inserisci la targa'))
  }

  const yearRaw = String(formData.get('year') ?? '').trim()
  const odoRaw = String(formData.get('odometer') ?? '').trim()

  const { error } = await supabase.from('vehicles').insert({
    company_id: membership.company_id,
    plate,
    make: String(formData.get('make') ?? '').trim() || null,
    model: String(formData.get('model') ?? '').trim() || null,
    year: yearRaw ? Number(yearRaw) : null,
    odometer: odoRaw ? Number(odoRaw) : null,
    type: String(formData.get('type') ?? 'auto'),
  })

  if (error) {
    const msg = error.message.includes('Limite del piano')
      ? error.message + ' Torna alla dashboard e cambia piano dalla sezione prezzi.'
      : error.message
    redirect('/dashboard/vehicles/new?error=' + encodeURIComponent(msg))
  }

  await logActivity(supabase, membership.company_id, user.id, 'veicolo', 'Creato veicolo ' + plate)

  redirect('/dashboard')
}
