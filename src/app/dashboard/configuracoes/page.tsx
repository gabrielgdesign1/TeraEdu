import { redirect } from 'next/navigation'

/** As configurações abrem em modal (ConfiguracoesModal); isto mantém links antigos funcionando. */
export default function Configuracoes() {
  redirect('/dashboard?configuracoes=1')
}
