import type { Metadata } from 'next'
import Link from 'next/link'
import { PaginaLegal } from '@/components/PaginaLegal'
import { EMAIL_CONTATO, RESPONSAVEL } from '@/lib/legal'

export const metadata: Metadata = {
  title: 'Política de privacidade · TeraEdu',
  description: 'Como o TeraEdu coleta, usa e protege seus dados pessoais, de acordo com a LGPD.',
}

export default function Privacidade() {
  const email = <a href={`mailto:${EMAIL_CONTATO}`}>{EMAIL_CONTATO}</a>

  return (
    <PaginaLegal titulo="Política de privacidade">
      <p>
        Esta política explica quais dados pessoais o TeraEdu coleta, para que usa, com quem compartilha e
        quais são os seus direitos. Ela segue a Lei Geral de Proteção de Dados (Lei 13.709/2018, “LGPD”),
        o Marco Civil da Internet (Lei 12.965/2014) e o Estatuto Digital da Criança e do Adolescente
        (Lei 15.211/2025, “ECA Digital”).
      </p>

      <h2>1. Quem é o responsável pelos seus dados</h2>
      <p>
        O controlador dos dados é <strong>{RESPONSAVEL}</strong>, responsável pelo TeraEdu (useteraedu.com). Para qualquer assunto sobre privacidade, inclusive
        para falar com o encarregado pelo tratamento de dados, escreva para {email}.
      </p>

      <h2>2. Quais dados coletamos</h2>
      <ul>
        <li><strong>Cadastro:</strong> nome, e-mail e senha. A senha é guardada de forma criptografada pelo nosso provedor de autenticação e nós não temos acesso a ela. Se você entrar com o Google, recebemos o nome, o e-mail e a foto da sua conta Google.</li>
        <li><strong>Perfil de estudos:</strong> foto de perfil (opcional), vestibular e universidade de interesse, curso, ano escolar, objetivo, data da prova, matérias prioritárias e as respostas que você dá para montar o plano de estudos (horas por dia, dias da semana, matérias com facilidade ou dificuldade).</li>
        <li><strong>Uso do app:</strong> questões respondidas e acertos, questões salvas, flashcards, resumos, conversas com a IA Tutora, atividades, tempo de estudo e sequência de dias.</li>
        <li><strong>Conteúdo que você envia:</strong> textos, temas e o texto de PDFs que você envia para gerar resumos e flashcards. O PDF é lido no seu próprio navegador; só o texto extraído é enviado ao servidor.</li>
        <li><strong>Plano e créditos:</strong> plano contratado, saldo de créditos e registros de uso da IA (tipo de ação, tamanho da resposta e custo).</li>
        <li><strong>Dados técnicos:</strong> endereço IP, data e hora de acesso, tipo de navegador e dispositivo, registros de erro e os cookies descritos na <Link href="/cookies">política de cookies</Link>.</li>
      </ul>
      <p>
        Não pedimos CPF, endereço, telefone nem dados sensíveis (como saúde, religião ou origem racial).
        Por favor, não escreva dados sensíveis seus ou de outras pessoas nas conversas com a IA.
      </p>

      <h2>3. Para que usamos seus dados e com qual base legal</h2>
      <ul>
        <li><strong>Criar e manter sua conta e oferecer as funções do app</strong> (questões, IA Tutora, resumos, flashcards, plano de estudos, estatísticas): execução de contrato (LGPD, art. 7º, V).</li>
        <li><strong>Controlar créditos e limites de uso de cada plano:</strong> execução de contrato (art. 7º, V).</li>
        <li><strong>Segurança, prevenção de fraude e de abuso</strong> (limite de tentativas de login e de uso da IA, registros de erro): legítimo interesse (art. 7º, IX) e proteção do próprio serviço.</li>
        <li><strong>Guardar registros de acesso pelo prazo da lei:</strong> cumprimento de obrigação legal (art. 7º, II, e Marco Civil, art. 15).</li>
        <li><strong>Melhorar o app</strong> com estatísticas agregadas de uso: legítimo interesse (art. 7º, IX).</li>
        <li><strong>Enviar e-mails do serviço</strong> (confirmação de conta, redefinição de senha, avisos importantes): execução de contrato. E-mails de novidades ou promoções só serão enviados com o seu consentimento, que pode ser retirado a qualquer momento.</li>
      </ul>
      <p>
        Não vendemos seus dados. Não usamos seus dados para publicidade direcionada nem criamos perfis
        de comportamento para fins comerciais.
      </p>

      <h2>4. Inteligência artificial</h2>
      <p>
        As funções de IA (IA Tutora, resumos, flashcards, correção e geração de questões e plano de estudos)
        enviam o conteúdo da sua solicitação para a Anthropic, empresa que fornece o modelo de IA. Esse
        conteúdo é usado só para gerar a resposta. Pelos termos comerciais da Anthropic, os dados enviados
        pela API não são usados para treinar os modelos dela.
      </p>
      <p>
        O TeraEdu não toma decisões automatizadas que afetem seus direitos. As respostas da IA podem
        conter erros e não substituem um professor.
      </p>

      <h2>5. Com quem compartilhamos</h2>
      <p>Compartilhamos dados apenas com empresas que nos ajudam a operar o app (operadores), na medida do necessário:</p>
      <ul>
        <li><strong>Supabase:</strong> banco de dados, autenticação e armazenamento de fotos de perfil. Servidores em São Paulo, Brasil.</li>
        <li><strong>Vercel:</strong> hospedagem do site e execução do servidor. Estados Unidos e outros países.</li>
        <li><strong>Anthropic:</strong> modelo de IA. Estados Unidos.</li>
        <li><strong>Upstash:</strong> controle de limite de uso, com identificadores temporários (IP ou ID da conta).</li>
        <li><strong>Google:</strong> somente se você escolher entrar com a conta Google.</li>
      </ul>
      <p>
        Também podemos compartilhar dados quando a lei exigir ou por ordem de autoridade competente.
      </p>

      <h2>6. Transferência internacional</h2>
      <p>
        Alguns desses fornecedores processam dados fora do Brasil, principalmente nos Estados Unidos.
        Essas transferências são feitas com as garantias previstas no art. 33 da LGPD e na regulamentação
        da ANPD, como cláusulas contratuais de proteção de dados.
      </p>

      <h2>7. Por quanto tempo guardamos</h2>
      <ul>
        <li>Dados da conta e de estudo: enquanto sua conta existir.</li>
        <li>Registros de acesso (IP, data e hora): no mínimo 6 meses, como exige o Marco Civil da Internet (art. 15).</li>
        <li>Registros de uso de créditos: pelo tempo necessário para cumprir obrigações legais e exercer direitos em processos.</li>
        <li>Cópias de segurança: até 30 dias depois da exclusão.</li>
      </ul>
      <p>
        Quando você exclui a conta, apagamos ou anonimizamos seus dados, exceto os que a lei manda guardar
        (LGPD, art. 16).
      </p>

      <h2>8. Seus direitos</h2>
      <p>Pela LGPD (art. 18), você pode, a qualquer momento:</p>
      <ul>
        <li>confirmar se tratamos seus dados e ter acesso a eles;</li>
        <li>corrigir dados incompletos, inexatos ou desatualizados;</li>
        <li>pedir anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desacordo com a lei;</li>
        <li>pedir a portabilidade dos seus dados;</li>
        <li>pedir a eliminação dos dados tratados com base no seu consentimento e revogar esse consentimento;</li>
        <li>saber com quem compartilhamos seus dados;</li>
        <li>se opor a um tratamento que descumpra a lei.</li>
      </ul>
      <p>
        Você pode editar seu perfil e excluir sua conta em <strong>Configurações</strong>, dentro do app.
        Para os demais pedidos, escreva para {email}. Respondemos em até 15 dias. Você também pode
        reclamar na Autoridade Nacional de Proteção de Dados (ANPD), em gov.br/anpd.
      </p>

      <h2>9. Crianças e adolescentes</h2>
      <p>
        O TeraEdu é feito para estudantes que se preparam para o ENEM e vestibulares. Por isso:
      </p>
      <ul>
        <li>o app não é destinado a menores de 13 anos;</li>
        <li>adolescentes entre 13 e 17 anos só podem usar com o conhecimento e a autorização dos pais ou responsáveis;</li>
        <li>coletamos apenas os dados necessários para o estudo e não exibimos publicidade nem criamos perfis para fins comerciais;</li>
        <li>pais e responsáveis podem pedir acesso, correção ou exclusão dos dados do adolescente pelo e-mail {email}.</li>
      </ul>
      <p>
        Se soubermos que uma conta pertence a uma criança menor de 13 anos, ela será excluída.
      </p>

      <h2>10. Segurança</h2>
      <p>
        Usamos conexão criptografada (HTTPS), senhas protegidas pelo provedor de autenticação, regras no
        banco de dados que impedem um usuário de ver os dados de outro e limites contra tentativas abusivas.
        Nenhum sistema é 100% seguro. Se acontecer um incidente de segurança com risco relevante para você,
        avisaremos você e a ANPD, como manda a LGPD (art. 48).
      </p>

      <h2>11. Mudanças nesta política</h2>
      <p>
        Podemos atualizar esta política. Quando a mudança for relevante, avisaremos no app ou por e-mail
        antes de ela valer. A data no topo mostra a versão atual.
      </p>

      <h2>12. Contato</h2>
      <p>Dúvidas ou pedidos sobre seus dados: {email}.</p>
    </PaginaLegal>
  )
}
