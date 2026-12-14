import type { Metadata } from 'next'
import Link from 'next/link'
import { PaginaLegal } from '@/components/PaginaLegal'
import { EMAIL_CONTATO, RESPONSAVEL } from '@/lib/legal'

export const metadata: Metadata = {
  title: 'Termos de uso · TeraEdu',
  description: 'Regras de uso do TeraEdu, plataforma de estudos com IA para ENEM e vestibulares.',
}

export default function Termos() {
  const email = <a href={`mailto:${EMAIL_CONTATO}`}>{EMAIL_CONTATO}</a>

  return (
    <PaginaLegal titulo="Termos de uso">
      <p>
        Estes termos são o contrato entre você e <strong>{RESPONSAVEL}</strong>, responsável
        pelo TeraEdu (useteraedu.com). Ao criar uma conta ou usar o app, você concorda com estes termos e com
        a <Link href="/privacidade">política de privacidade</Link>. Se não concordar, não use o TeraEdu.
      </p>

      <h2>1. Quem pode usar</h2>
      <ul>
        <li>O TeraEdu não é destinado a menores de 13 anos.</li>
        <li>Se você tem entre 13 e 17 anos, precisa da autorização dos seus pais ou responsáveis. Eles também ficam responsáveis por qualquer contratação de plano pago.</li>
        <li>Você deve informar dados verdadeiros e manter sua senha em segredo. A conta é pessoal e não pode ser compartilhada.</li>
      </ul>

      <h2>2. O que o TeraEdu oferece</h2>
      <p>
        O TeraEdu é uma plataforma de estudos com banco de questões do ENEM e de vestibulares, IA Tutora,
        resumos, flashcards, plano de estudos e estatísticas de desempenho. As funções podem mudar com o tempo.
      </p>
      <p>
        As questões de provas oficiais são reproduzidas para fins educacionais, com indicação da prova e do ano.
        O TeraEdu não tem vínculo com o INEP, o MEC ou as instituições organizadoras dos vestibulares
        (como Fuvest, Comvest/Unicamp, ITA e IME). Os nomes dessas provas pertencem aos seus titulares.
      </p>

      <h2>3. Conteúdo gerado por inteligência artificial</h2>
      <ul>
        <li>Respostas, resumos, flashcards, questões, correções e planos gerados pela IA podem conter erros ou imprecisões. Confira informações importantes em fontes oficiais.</li>
        <li>O TeraEdu é uma ferramenta de apoio. Ele não substitui professores e não garante aprovação em nenhum exame.</li>
        <li>É proibido usar o TeraEdu para colar ou fraudar provas, trabalhos ou avaliações.</li>
      </ul>

      <h2>4. Planos, créditos e pagamento</h2>
      <ul>
        <li>O plano Gratuito dá acesso às funções básicas com um limite mensal de créditos de IA. Os limites de cada plano estão na página de planos.</li>
        <li>Créditos servem só para usar as funções de IA dentro do app. Eles não têm valor em dinheiro, não podem ser transferidos e não acumulam de um ciclo para o outro, salvo indicação em contrário na página de planos.</li>
        <li>Nos planos pagos, o preço, a forma de cobrança e a periodicidade (mensal ou anual) são mostrados antes da contratação. A assinatura renova automaticamente até ser cancelada.</li>
        <li>Você pode cancelar a qualquer momento em Configurações. O acesso pago continua até o fim do período já pago.</li>
        <li><strong>Direito de arrependimento:</strong> você pode desistir da contratação em até 7 dias após o pagamento e receber o valor de volta integralmente (Código de Defesa do Consumidor, art. 49). Basta escrever para {email}.</li>
      </ul>

      <h2>5. Regras de uso</h2>
      <p>Ao usar o TeraEdu, você não pode:</p>
      <ul>
        <li>tentar burlar limites de uso, créditos ou planos;</li>
        <li>usar robôs, scripts ou extração automática de conteúdo;</li>
        <li>revender, sublicenciar ou dar acesso da sua conta a terceiros;</li>
        <li>enviar conteúdo ilegal, ofensivo, discriminatório ou que viole direitos de outras pessoas;</li>
        <li>tentar invadir, sobrecarregar ou atrapalhar o funcionamento do app.</li>
      </ul>

      <h2>6. Seu conteúdo</h2>
      <p>
        Os textos, PDFs e mensagens que você envia continuam sendo seus. Você nos autoriza a processá-los
        só para prestar o serviço (por exemplo, gerar um resumo). Você é responsável por ter o direito de
        usar o material que envia.
      </p>

      <h2>7. Propriedade intelectual</h2>
      <p>
        A marca TeraEdu, o design, o código e os textos do app pertencem ao responsável pelo TeraEdu.
        Você pode usar o conteúdo gerado para você nos seus estudos pessoais.
      </p>

      <h2>8. Disponibilidade</h2>
      <p>
        Trabalhamos para manter o app no ar, mas podem acontecer interrupções para manutenção ou por falhas
        de fornecedores. Avisaremos com antecedência sobre mudanças relevantes nos planos pagos.
      </p>

      <h2>9. Suspensão e encerramento</h2>
      <p>
        Você pode excluir sua conta a qualquer momento em Configurações. Podemos suspender ou encerrar contas
        que violem estes termos. Quando possível, avisaremos antes e explicaremos o motivo.
      </p>

      <h2>10. Responsabilidade</h2>
      <p>
        Respondemos pelo serviço nos termos do Código de Defesa do Consumidor. Não respondemos por resultados
        em provas, por decisões tomadas só com base em respostas da IA ou por mau uso da conta por terceiros
        quando a senha foi compartilhada. Nada nestes termos limita direitos que a lei garante ao consumidor.
      </p>

      <h2>11. Mudanças nestes termos</h2>
      <p>
        Podemos atualizar estes termos. Mudanças relevantes serão avisadas no app ou por e-mail antes de
        valer. Se continuar usando o TeraEdu depois disso, você concorda com a nova versão.
      </p>

      <h2>12. Lei e foro</h2>
      <p>
        Estes termos seguem as leis brasileiras. Qualquer disputa pode ser resolvida no foro do seu domicílio,
        como garante o Código de Defesa do Consumidor.
      </p>

      <h2>13. Contato</h2>
      <p>Dúvidas, reclamações ou pedidos: {email}.</p>
    </PaginaLegal>
  )
}
