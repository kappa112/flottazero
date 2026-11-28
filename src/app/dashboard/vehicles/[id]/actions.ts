'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireCompany } from '@/utils/context'

export async function addDeadline(formData: FormData) {
  const { supabase } = await requireCompany()
  const vehicleId = String(formData.get('vehicle_id') ?? '')
  const kind = String(formData.get('kind') ?? 'altro')
  const dueDate = String(formData.get('due_date') ?? '')

  if (!dueDate) {
    redirect('/dashboard/vehicles/' + vehicleId + '?error=' + encodeURIComponent('Inserisci la data'))
  }

  const { error } = await supabase
    .from('deadlines')
    .insert({ vehicle_id: vehicleId, kind, due_date: dueDate })

  if (error) {
    redirect('/dashboard/vehicles/' + vehicleId + '?error=' + encodeURIComponent(error.message))
  }

  revalidatePath('/dashboard/vehicles/' + vehicleId)
  redirect('/dashboard/vehicles/' + vehicleId)
}

export async function completeDeadline(formData: FormData) {
  const { supabase } = await requireCompany()
  const vehicleId = String(formData.get('vehicle_id') ?? '')
  const id = String(formData.get('id') ?? '')

  await supabase.from('deadlines').update({ status: 'completata' }).eq('id', id)

  revalidatePath('/dashboard/vehicles/' + vehicleId)
  redirect('/dashboard/vehicles/' + vehicleId)
}

export async function addMaintenance(formData: FormData) {
  const { supabase } = await requireCompany()
  const vehicleId = String(formData.get('vehicle_id') ?? '')
  const description = String(formData.get('description') ?? '').trim()
  const performedOn = String(formData.get('performed_on') ?? '')
  const amountRaw = String(formData.get('amount') ?? '0').replace(',', '.')
  const supplier = String(formData.get('supplier') ?? '').trim()

  if (!description) {
    redirect('/dashboard/vehicles/' + vehicleId + '?error=' + encodeURIComponent('Inserisci la descrizione'))
  }

  const { error } = await supabase.from('maintenance_records').insert({
    vehicle_id: vehicleId,
    description,
    performed_on: performedOn || undefined,
    amount: Number(amountRaw) || 0,
    supplier: supplier || null,
  })

  if (error) {
    redirect('/dashboard/vehicles/' + vehicleId + '?error=' + encodeURIComponent(error.message))
  }

  revalidatePath('/dashboard/vehicles/' + vehicleId)
  redirect('/dashboard/vehicles/' + vehicleId)
}

export async function uploadDocument(formData: FormData) {
  const { supabase, membership } = await requireCompany()
  const vehicleId = String(formData.get('vehicle_id') ?? '')
  const kind = String(formData.get('kind') ?? 'altro')
  const file = formData.get('file') as File | null

  if (!file || file.size === 0) {
    redirect('/dashboard/vehicles/' + vehicleId + '?error=' + encodeURIComponent('Seleziona un file'))
  }

  const ext = (file.name.split('.').pop() || 'pdf').toLowerCase()
  const path = membership.company_id + '/' + vehicleId + '/' + crypto.randomUUID() + '.' + ext

  const { error: uploadError } = await supabase.storage
    .from('documenti')
    .upload(path, file, { contentType: file.type || 'application/octet-stream' })

  if (uploadError) {
    redirect('/dashboard/vehicles/' + vehicleId + '?error=' + encodeURIComponent(uploadError.message))
  }

  const { error } = await supabase.from('documents').insert({
    vehicle_id: vehicleId,
    kind,
    file_path: path,
    file_name: file.name,
  })

  if (error) {
    redirect('/dashboard/vehicles/' + vehicleId + '?error=' + encodeURIComponent(error.message))
  }

  revalidatePath('/dashboard/vehicles/' + vehicleId)
  redirect('/dashboard/vehicles/' + vehicleId)
}

export async function deleteDocument(formData: FormData) {
  const { supabase } = await requireCompany()
  const vehicleId = String(formData.get('vehicle_id') ?? '')
  const id = String(formData.get('id') ?? '')
  const path = String(formData.get('path') ?? '')

  await supabase.storage.from('documenti').remove([path])
  await supabase.from('documents').delete().eq('id', id)

  revalidatePath('/dashboard/vehicles/' + vehicleId)
  redirect('/dashboard/vehicles/' + vehicleId)
}

export async function deleteVehicle(formData: FormData) {
  const { supabase } = await requireCompany()
  const id = String(formData.get('id') ?? '')

  await supabase.from('vehicles').delete().eq('id', id)

  revalidatePath('/dashboard')
  redirect('/dashboard')
}
