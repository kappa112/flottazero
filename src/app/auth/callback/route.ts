import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const { data: { user } } = await supabase.auth.getUser()
      if (user?.email) {
        await supabase.from('profiles').update({ email: user.email }).eq('id', user.id)
      }
      return NextResponse.redirect(origin + next)
    }
  }

  return NextResponse.redirect(
    origin + '/login?error=' + encodeURIComponent('Link non valido o scaduto')
  )
}