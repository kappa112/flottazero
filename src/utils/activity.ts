export async function logActivity(
  supabase: { rpc: (fn: string, args: Record<string, unknown>) => PromiseLike<{ error: { message: string } | null }> },
  companyId: string,
  userId: string | null,
  entity: string,
  detail: string
) {
  const { error } = await supabase.rpc('log_activity', {
    p_company: companyId,
    p_entity: entity,
    p_detail: detail,
  })

  if (error) console.error('activity_log:', error.message)
}