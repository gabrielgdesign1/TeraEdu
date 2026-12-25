'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase'

export type UserProfile = {
  id: string
  nome: string | null
  universidade: string | null
  curso: string | null
  ano_escolar: string | null
  objetivo: string | null
  onboarding_ok: boolean
  avatar_url: string | null
  vestibular_principal: string | null
  ano_prova: string | null
  materias_prioritarias: string[]
  plano: 'gratuito' | 'plus' | 'premium'
}

// A barra lateral e a página têm cada uma o seu useProfile; o evento mantém todos iguais.
const PERFIL_ATUALIZADO = 'perfil-atualizado'

export function useProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setLoading(false); return }

    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (data) {
      setProfile(data as UserProfile)
    } else {
      // Cria perfil vazio se não existe ainda
      // cadastro por e-mail manda `nome`; login com Google manda `full_name`
      const meta = user.user_metadata ?? {}
      const nome = (meta.nome || meta.full_name || meta.name || user.email?.split('@')[0] || null) as string | null
      const novo = { id: user.id, nome, onboarding_ok: false }
      await supabase.from('user_profiles').upsert(novo)
      setProfile({
        ...novo, universidade: null, curso: null, ano_escolar: null, objetivo: null,
        avatar_url: null, vestibular_principal: null, ano_prova: null,
        materias_prioritarias: [], plano: 'gratuito',
      })
    }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    const atualizar = (e: Event) => setProfile((e as CustomEvent<UserProfile>).detail)
    window.addEventListener(PERFIL_ATUALIZADO, atualizar)
    return () => window.removeEventListener(PERFIL_ATUALIZADO, atualizar)
  }, [])

  /** Devolve false quando o banco não gravou, para a tela não dizer "Salvo!" à toa. */
  async function salvarProfile(campos: Partial<Omit<UserProfile, 'id'>>): Promise<boolean> {
    if (!profile) return false
    const supabase = createClient()
    const { data } = await supabase
      .from('user_profiles')
      .update(campos)
      .eq('id', profile.id)
      .select()
      .single()
    if (!data) return false
    window.dispatchEvent(new CustomEvent(PERFIL_ATUALIZADO, { detail: data }))
    return true
  }

  return { profile, loading, salvarProfile, reload: load }
}
