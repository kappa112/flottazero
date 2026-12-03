'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireCompany } from '@/utils/context'

export async function updateVehicle(formData: FormData) {
  const { supabase } = await requireCompany()
  const id = String(formData.get('id') ?? '')
  const plate = String(formData.get('plate') ?? '').trim().toUpperCase()

  if (!plate) {
    redirect('/dashboard/vehicles/' + id + '/edit?error=' + encodeURIComponent('La targa è obbligatoria'))
  }

  const yearRaw = String(formData.get('year') ?? '').trim()
  const odoRaw = String(formData.get('odometer') ?? '').trim()
  const assignedRaw = formData.get('assigned_to')
  const assigned = assignedRaw === null ? undefined : String(assignedRaw).trim() || null

  const { error } = await supabase
    .from('vehicles')
    .update({
      plate,
      make: String(formData.get('make') ?? '').trim() || null,
      model: String(formData.get('model') ?? '').trim() || null,
      year: yearRaw ? Number(yearRaw) : null,
      odometer: odoRaw ? Number(odoRaw) : null,
      type: String(formData.get('type') ?? 'auto'),
      assigned_to: assigned,
      notes: String(formData.get('notes') ?? '').trim() || null,
    })
    .eq('id', id)

  if (error) {
    redirect('/dashboard/vehicles/' + id + '/edit?error=' + encodeURIComponent(error.message))
  }

  revalidatePath('/dashboard/vehicles/' + id)
  redirect('/dashboard/vehicles/' + id)
}
