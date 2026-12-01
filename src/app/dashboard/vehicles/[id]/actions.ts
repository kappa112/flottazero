'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireCompany } from '@/utils/context'
import { logActivity } from '@/utils/activity'

function fail(vehicleId: string, message: string): never {
  redirect('/dashboard/vehicles/' + vehicleId + '?error=' + encodeURIComponent(message))
}

export async function addDeadline(formData: FormData) {
  const { supabase, user, membership } = await requireCompany()
  const vehicleId = String(formData.get('vehicle_id') ?? '')
  const kind = String(formData.get('kind') ?? 'altro')
  const dueDate = String(formData.get('due_date') ?? '')

  if (!dueDate) fail(vehicleId, 'Inserisci la data')

  const { error } = await supabase
    .from('deadlines')
    .insert({ vehicle_id: vehicleId, kind, due_date: dueDate })

  if (error) fail(vehicleId, error.message)

  await logActivity(supabase, membership.company_id, user.id, 'scadenza', 'Aggiunta scadenza ' + kind + ' al ' + dueDate)

  revalidatePath('/dashboard/vehicles/' + vehicleId)
  redirect('/dashboard/vehicles/' + vehicleId)
}

export async function completeDeadline(formData: FormData) {
  const { supabase, user, membership } = await requireCompany()
  const vehicleId = String(formData.get('vehicle_id') ?? '')
  const id = String(formData.get('id') ?? '')

  const back = String(formData.get('back') ?? '')

  await supabase.from('deadlines').update({ status: 'completata' }).eq('id', id)
  await logActivity(supabase, membership.company_id, user.id, 'scadenza', 'Scadenza segnata come completata')

  revalidatePath('/dashboard/vehicles/' + vehicleId)
  if (back) {
    revalidatePath(back)
    redirect(back)
  }
  redirect('/dashboard/vehicles/' + vehicleId)
}

export async function addMaintenance(formData: FormData) {
  const { supabase, user, membership } = await requireCompany()
  const vehicleId = String(formData.get('vehicle_id') ?? '')
  const description = String(formData.get('description') ?? '').trim()
  const performedOn = String(formData.get('performed_on') ?? '')
  const amountRaw = String(formData.get('amount') ?? '0').replace(',', '.')
  const supplier = String(formData.get('supplier') ?? '').trim()

  if (!description) fail(vehicleId, 'Inserisci la descrizione')

  const { error } = await supabase.from('maintenance_records').insert({
    vehicle_id: vehicleId,
    description,
    performed_on: performedOn || undefined,
    amount: Number(amountRaw) || 0,
    supplier: supplier || null,
  })

  if (error) fail(vehicleId, error.message)

  await logActivity(supabase, membership.company_id, user.id, 'spesa', 'Intervento: ' + description + ' (' + (Number(amountRaw) || 0).toFixed(2) + ' EUR)')

  revalidatePath('/dashboard/vehicles/' + vehicleId)
  redirect('/dashboard/vehicles/' + vehicleId)
}

export async function uploadDocument(formData: FormData) {
  const { supabase, user, membership } = await requireCompany()
  const vehicleId = String(formData.get('vehicle_id') ?? '')
  const kind = String(formData.get('kind') ?? 'altro')
  const file = formData.get('file') as File | null

  if (!file || file.size === 0) fail(vehicleId, 'Seleziona un file')

  const MAX_MB = 10
  const ALLOWED = ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'heic']
  const ext = (file.name.split('.').pop() || 'pdf').toLowerCase()

  if (file.size > MAX_MB * 1024 * 1024) fail(vehicleId, 'File troppo grande: massimo ' + MAX_MB + ' MB')
  if (!ALLOWED.includes(ext)) fail(vehicleId, 'Formato non ammesso: usa PDF, JPG, PNG, WEBP o HEIC')

  const path = membership.company_id + '/' + vehicleId + '/' + crypto.randomUUID() + '.' + ext

  const { error: uploadError } = await supabase.storage
    .from('documenti')
    .upload(path, file, { contentType: file.type || 'application/octet-stream' })

  if (uploadError) fail(vehicleId, uploadError.message)

  const { error } = await supabase.from('documents').insert({
    vehicle_id: vehicleId,
    kind,
    file_path: path,
    file_name: file.name,
  })

  if (error) {
    await supabase.storage.from('documenti').remove([path])
    fail(vehicleId, error.message)
  }

  await logActivity(supabase, membership.company_id, user.id, 'documento', 'Caricato ' + file.name)

  revalidatePath('/dashboard/vehicles/' + vehicleId)
  redirect('/dashboard/vehicles/' + vehicleId)
}

export async function deleteDocument(formData: FormData) {
  const { supabase, user, membership } = await requireCompany()
  const vehicleId = String(formData.get('vehicle_id') ?? '')
  const id = String(formData.get('id') ?? '')
  const path = String(formData.get('path') ?? '')
  const back = String(formData.get('back') ?? '')

  await supabase.storage.from('documenti').remove([path])
  await supabase.from('documents').delete().eq('id', id)
  await logActivity(supabase, membership.company_id, user.id, 'documento', 'Eliminato documento')

  revalidatePath('/dashboard/vehicles/' + vehicleId)
  if (back) {
    revalidatePath(back)
    redirect(back)
  }
  redirect('/dashboard/vehicles/' + vehicleId)
}

export async function deleteVehicle(formData: FormData) {
  const { supabase, user, membership } = await requireCompany()
  const id = String(formData.get('id') ?? '')

  const { data: vehicle } = await supabase.from('vehicles').select('plate').eq('id', id).maybeSingle()
  const { data: docs } = await supabase.from('documents').select('file_path').eq('vehicle_id', id)
  const paths = (docs ?? []).map((d) => d.file_path)
  if (paths.length > 0) await supabase.storage.from('documenti').remove(paths)

  await supabase.from('vehicles').delete().eq('id', id)
  await logActivity(supabase, membership.company_id, user.id, 'veicolo', 'Eliminato veicolo ' + (vehicle?.plate ?? ''))

  revalidatePath('/dashboard')
  redirect('/dashboard')
}