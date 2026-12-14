import type { Metadata } from 'next'
import Link from 'next/link'
import { PaginaLegal } from '@/components/PaginaLegal'
import { EMAIL_CONTATO } from '@/lib/legal'

export const metadata: Metadata = {
  title: 'Política de cookies · TeraEdu',
  description: 'Quais cookies e dados de navegador o TeraEdu usa e por quê.',
}

export default function Cookies() {
  return (
    <PaginaLegal titulo="Política de cookies">
      <p>
        Cookies são pequenos arquivos que um site guarda no seu navegador. O TeraEdu usa apenas o mínimo
        necessário para o app funcionar. Esta política complementa a <Link href="/privacidade">política de privacidade</Link>.
      </p>

      <h2>1. O que usamos</h2>
      <ul>
        <li>
          <strong>Cookies de sessão (necessários):</strong> nomes começando com <code>sb-</code>, criados pelo
          nosso provedor de autenticação (Supabase). Eles mantêm você conectado à sua conta e protegem o acesso.
          Duram enquanto você estiver conectado e são apagados quando você sai da conta.
        </li>
        <li>
          <strong>Preferência de tema (armazenamento local):</strong> o item <code>theme</code> guarda se você
          prefere o modo claro ou escuro. Fica só no seu navegador e não identifica você.
        </li>
        <li>
          <strong>Última forma de login (armazenamento local):</strong> o item <code>ultimo_login</code> guarda se
          você entrou pela última vez com Google ou com e-mail, para destacar essa opção na tela de login.
          Fica só no seu navegador e não identifica você.
        </li>
      </ul>

      <h2>2. O que não usamos</h2>
      <p>
        Não usamos cookies de publicidade, de rastreamento entre sites nem ferramentas de análise de terceiros.
        Por isso não pedimos consentimento para cookies: os que usamos são estritamente necessários para
        prestar o serviço que você pediu. Se um dia passarmos a usar cookies não necessários, vamos pedir sua
        autorização antes.
      </p>

      <h2>3. Como controlar</h2>
      <p>
        Você pode apagar ou bloquear cookies nas configurações do seu navegador. Se bloquear os cookies de
        sessão, não será possível entrar na sua conta.
      </p>

      <h2>4. Contato</h2>
      <p>Dúvidas: <a href={`mailto:${EMAIL_CONTATO}`}>{EMAIL_CONTATO}</a>.</p>
    </PaginaLegal>
  )
}
