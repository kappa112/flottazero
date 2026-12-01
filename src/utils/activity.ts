export async function logActivity(
  supabase: { from: (table: string) => any },
  companyId: string,
  userId: string | null,
  entity: string,
  detail: string
) {
  const { error } = await supabase.from('activity_log').insert({
    company_id: companyId,
    user_id: userId,
    entity,
    detail,
  })

  if (error) console.error('activity_log:', error.message)
}