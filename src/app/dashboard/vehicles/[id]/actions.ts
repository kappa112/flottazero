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
  const docKind = String(formData.get('doc_kind') ?? '').trim()

  const odometerRaw = String(formData.get('odometer') ?? '').trim()
  const odometer = Number(odometerRaw)

  if (!description) fail(vehicleId, 'Inserisci la descrizione')
  if (!odometerRaw || !Number.isFinite(odometer) || odometer <= 0) fail(vehicleId, 'Inserisci i chilometri')

  const { error } = await supabase.from('maintenance_records').insert({
    vehicle_id: vehicleId,
    description,
    performed_on: performedOn || undefined,
    amount: Number(amountRaw) || 0,
    odometer,
    supplier: supplier || null,
    doc_kind: docKind || null,
  })

  if (error) fail(vehicleId, error.message)

  const { data: current } = await supabase.from('vehicles').select('odometer').eq('id', vehicleId).maybeSingle()
  if (!current?.odometer || odometer > current.odometer) {
    await supabase.from('vehicles').update({ odometer }).eq('id', vehicleId)
}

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

  const { error } = await supabase.from('documents').delete().eq('id', id)
  if (error) fail(vehicleId, 'Non puoi eliminare questo documento')

  await supabase.storage.from('documenti').remove([path])
  await logActivity(supabase, membership.company_id, user.id, 'documento', 'Eliminato documento')

  redirect(back || '/dashboard/vehicles/' + vehicleId)
}

export async function restoreVehicle(formData: FormData) {
  const { supabase, user, membership } = await requireCompany()
  const id = String(formData.get('id') ?? '')

  const { error } = await supabase.from('vehicles').update({ deleted_at: null }).eq('id', id)
  if (error) fail(id, 'Non puoi ripristinare questo veicolo')

  await logActivity(supabase, membership.company_id, user.id, 'veicolo', 'Ripristinato veicolo')
  revalidatePath('/dashboard')
  redirect('/dashboard/vehicles/' + id)
}

export async function deleteVehicle(formData: FormData) {
  const { supabase, user, membership } = await requireCompany()
  const id = String(formData.get('id') ?? '')

  const { data: vehicle } = await supabase.from('vehicles').select('plate').eq('id', id).maybeSingle()

  const { error } = await supabase
    .from('vehicles')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)

  if (error) fail(id, 'Non puoi archiviare questo veicolo')

  await logActivity(supabase, membership.company_id, user.id, 'veicolo', 'Archiviato veicolo ' + (vehicle?.plate ?? ''))

  revalidatePath('/dashboard')
  redirect('/dashboard')
}
export async function uploadPhoto(formData: FormData) {
  const { supabase, user, membership } = await requireCompany()
  const vehicleId = String(formData.get('vehicle_id') ?? '')
  const file = formData.get('photo') as File | null

  if (!file || file.size === 0) fail(vehicleId, 'Seleziona una foto')
  if (file.size > 5 * 1024 * 1024) fail(vehicleId, 'Foto troppo grande: massimo 5 MB')

  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase()
  if (!['jpg', 'jpeg', 'png', 'webp'].includes(ext)) fail(vehicleId, 'Formato non ammesso: usa JPG, PNG o WEBP')

  const path = membership.company_id + '/' + vehicleId + '/foto-' + crypto.randomUUID() + '.' + ext

  const { error: upErr } = await supabase.storage.from('documenti').upload(path, file, { contentType: file.type || 'image/jpeg' })
  if (upErr) fail(vehicleId, upErr.message)

  const { data: old } = await supabase.from('vehicles').select('photo_path').eq('id', vehicleId).maybeSingle()
  if (old?.photo_path) await supabase.storage.from('documenti').remove([old.photo_path])

  const { error } = await supabase.from('vehicles').update({ photo_path: path }).eq('id', vehicleId)
  if (error) fail(vehicleId, error.message)
  await logActivity(supabase, membership.company_id, user.id, 'veicolo', 'Aggiornata foto veicolo')
  revalidatePath('/dashboard/vehicles/' + vehicleId)
  revalidatePath('/dashboard')
  redirect('/dashboard/vehicles/' + vehicleId)
}

export async function deletePhoto(formData: FormData) {
  const { supabase, user, membership } = await requireCompany()
  const vehicleId = String(formData.get('vehicle_id') ?? '')
  const { data: v } = await supabase.from('vehicles').select('photo_path').eq('id', vehicleId).maybeSingle()
  if (v?.photo_path) await supabase.storage.from('documenti').remove([v.photo_path])
  await supabase.from('vehicles').update({ photo_path: null }).eq('id', vehicleId)
  await logActivity(supabase, membership.company_id, user.id, 'veicolo', 'Rimossa foto veicolo')
  revalidatePath('/dashboard/vehicles/' + vehicleId)
  revalidatePath('/dashboard')
  redirect('/dashboard/vehicles/' + vehicleId)
}

export async function updateMaintenance(formData: FormData) {
  const { supabase, user, membership } = await requireCompany()
  const vehicleId = String(formData.get('vehicle_id') ?? '')
  const id = String(formData.get('id') ?? '')
  const description = String(formData.get('description') ?? '').trim()
  const performedOn = String(formData.get('performed_on') ?? '')
  const amountRaw = String(formData.get('amount') ?? '0').replace(',', '.')
  const supplier = String(formData.get('supplier') ?? '').trim()
  const docKind = String(formData.get('doc_kind') ?? '').trim()

  const odometerRaw = String(formData.get('odometer') ?? '').trim()
  const odometer = Number(odometerRaw)

  if (!description) fail(vehicleId, 'Inserisci la descrizione')
  if (!odometerRaw || !Number.isFinite(odometer) || odometer <= 0) fail(vehicleId, 'Inserisci i chilometri')

  const { error } = await supabase
    .from('maintenance_records')
    .update({
      description,
      performed_on: performedOn || undefined,
      amount: Number(amountRaw) || 0,
      odometer,
    supplier: supplier || null,
      doc_kind: docKind || null,
    })
    .eq('id', id)

  if (error) fail(vehicleId, error.message)

  const { data: current } = await supabase.from('vehicles').select('odometer').eq('id', vehicleId).maybeSingle()
  if (!current?.odometer || odometer > current.odometer) {
    await supabase.from('vehicles').update({ odometer }).eq('id', vehicleId)
}

  await logActivity(supabase, membership.company_id, user.id, 'spesa', 'Modificato intervento: ' + description)

  revalidatePath('/dashboard/vehicles/' + vehicleId)
  redirect('/dashboard/vehicles/' + vehicleId)
}

export async function deleteMaintenance(formData: FormData) {
  const { supabase, user, membership } = await requireCompany()
  const vehicleId = String(formData.get('vehicle_id') ?? '')
  const id = String(formData.get('id') ?? '')

  const { error } = await supabase.from('maintenance_records').delete().eq('id', id)
  if (error) fail(vehicleId, error.message)
  await logActivity(supabase, membership.company_id, user.id, 'spesa', 'Eliminato intervento')

  revalidatePath('/dashboard/vehicles/' + vehicleId)
  redirect('/dashboard/vehicles/' + vehicleId)
}