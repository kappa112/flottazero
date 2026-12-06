import { createClient } from '@supabase/supabase-js'

export async function register() {}

export async function onRequestError(
  err: unknown,
  request: { path: string; method: string; headers: Record<string, string | string[] | undefined> },
  context: { routerKind: string; routePath: string; routeType: string }
) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return

  const e = err as { message?: string; stack?: string; digest?: string }
  const ua = request.headers['user-agent']

  try {
    const db = createClient(url, key)
    await db.from('error_logs').insert({
      message: String(e?.message ?? err).slice(0, 500),
      stack: e?.stack ? e.stack.slice(0, 4000) : null,
      path: request.path,
      method: request.method,
      digest: e?.digest ?? null,
      user_agent: Array.isArray(ua) ? ua[0] : ua ?? null,
    })
  } catch {
    // non deve mai lanciare
  }
}