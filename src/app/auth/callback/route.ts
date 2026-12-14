import { NextResponse } from 'next/server'
import { withLogging } from '@/lib/apiHandler'
import { createServerSupabaseClient } from '@/lib/supabaseServer'

// Volta do login com Google: o Supabase manda ?code=..., que trocamos pela sessão (cookies).
// Destino fixo (/dashboard) para não abrir brecha de redirecionamento para outro site.
export const GET = withLogging('auth/callback', async (req, { log }) => {
  const { searchParams, origin } = new URL(req.url)
  const code = searchParams.get('code')

  if (code) {
    const supabase = await createServerSupabaseClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) return NextResponse.redirect(`${origin}/dashboard`)
    log.warn({ err: error.message }, 'troca do código OAuth falhou')
  }

  return NextResponse.redirect(`${origin}/login?erro=google`)
})
