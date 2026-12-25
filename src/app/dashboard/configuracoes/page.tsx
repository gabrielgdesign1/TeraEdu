'use client'

import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState, useCallback, type ReactNode } from "react"
import {
  LogOut, User, GraduationCap, CreditCard, Camera,
  Lock, Trash2, Check, Crown, Zap, Pencil,
} from "lucide-react"
import { useProfile } from "@/hooks/useProfile"
import { DashboardSidebar } from "@/components/DashboardSidebar"
import { ModalConfirmar } from "@/components/ModalConfirmar"
import { createClient } from "@/lib/supabase"
import { useRouter } from "next/navigation"

type Aba = 'conta' | 'estudos' | 'assinatura'

const VESTIBULARES = ['ENEM', 'FUVEST', 'UNICAMP', 'UNESP', 'UERJ', 'UnB', 'UFG', 'UFPR', 'ITA', 'IME']
const ANOS_PROVA = ['2026', '2027', '2028', '2029']
const MATERIAS = [
  'Português', 'Literatura', 'Matemática', 'Física', 'Química',
  'Biologia', 'História', 'Geografia', 'Filosofia', 'Sociologia',
  'Artes', 'Educação Física', 'Inglês',
]

const PLANOS = [
  { id: 'gratuito' as const, nome: 'Gratuito', preco: 'R$ 0',         desc: '900 créditos de IA por mês' },
  { id: 'plus'     as const, nome: 'Plus',     preco: 'R$ 23,99/mês', desc: '8.000 créditos de IA por mês' },
  { id: 'premium'  as const, nome: 'Premium',  preco: 'R$ 39,99/mês', desc: '13.500 créditos de IA por mês' },
]

export default function Configuracoes() {
  const { profile, loading, salvarProfile, reload } = useProfile()
  const router = useRouter()
  const [aba, setAba] = useState<Aba>('conta')

  return (
    <div className="min-h-screen bg-bg flex app-atmosphere">
      <DashboardSidebar />

      <main className="flex-1 min-w-0 ml-0 md:ml-20 px-4 md:px-10 py-6 md:py-10 pb-24 md:pb-10">
        <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-text text-2xl font-bold tracking-tight mb-1">Configurações</h1>
          <p className="text-text-muted text-sm">Sua conta, seus estudos e sua assinatura.</p>
        </div>

        {/* Abas */}
        <div className="flex gap-1 mb-8 bg-bg-card border border-border rounded-xl p-1 w-fit max-w-full overflow-x-auto">
          {([
            { id: 'conta'       as Aba, label: 'Minha Conta',  icon: User         },
            { id: 'estudos'     as Aba, label: 'Meus Estudos', icon: GraduationCap },
            { id: 'assinatura'  as Aba, label: 'Assinatura',   icon: CreditCard    },
          ]).map(t => (
            <button
              key={t.id}
              onClick={() => setAba(t.id)}
              className={`flex items-center gap-2 px-3.5 md:px-5 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                aba === t.id
                  ? 'bg-bg shadow-sm text-text border border-border'
                  : 'text-text-muted hover:text-text'
              }`}
            >
              <t.icon size={15} />
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-text-muted text-sm">
            <div className="w-4 h-4 border-2 border-border border-t-brand rounded-full animate-spin" />
            Carregando...
          </div>
        ) : (
          <>
            {aba === 'conta'      && <MinhaConta      profile={profile} salvarProfile={salvarProfile} router={router} />}
            {aba === 'estudos'    && <MeusEstudos     profile={profile} salvarProfile={salvarProfile} />}
            {aba === 'assinatura' && <Assinatura       profile={profile} salvarProfile={salvarProfile} reload={reload} />}
          </>
        )}
        </div>
      </main>
    </div>
  )
}

// ─── Peças compartilhadas ──────────────────────────────────────────────────────

const ERRO_SALVAR = 'Não foi possível salvar. Verifique sua conexão e tente novamente.'

function Rotulo({ children }: { children: ReactNode }) {
  return <span className="text-text-muted text-xs font-medium uppercase tracking-wider">{children}</span>
}

/** Botão pequeno que abre a edição; de resto a tela só mostra os dados. */
function BotaoEditar({ rotulo, onClick }: { rotulo: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={rotulo}
      className="flex-shrink-0 flex items-center gap-1.5 text-text-muted hover:text-brand text-xs font-medium px-2.5 py-1.5 -my-1 rounded-lg hover:bg-bg-hover transition-colors"
    >
      <Pencil size={12} /> Editar
    </button>
  )
}

function BotoesEdicao({ salvando, podeSalvar, rotulo, onCancelar }: {
  salvando: boolean
  podeSalvar: boolean
  rotulo: string
  onCancelar: () => void
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="submit"
        disabled={salvando || !podeSalvar}
        className="botao-brand disabled:opacity-50 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors"
      >
        {salvando ? 'Salvando...' : rotulo}
      </button>
      <button
        type="button"
        onClick={onCancelar}
        disabled={salvando}
        className="border border-border text-text-muted hover:text-text px-5 py-2.5 rounded-xl text-sm transition-colors"
      >
        Cancelar
      </button>
    </div>
  )
}

function AvisoSalvo({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="flex items-center gap-1.5 text-green-600 dark:text-green-400 text-xs font-medium">
      <Check size={13} /> {children}
    </p>
  )
}

// ─── Aba: Minha Conta ──────────────────────────────────────────────────────────

function MinhaConta({ profile, salvarProfile, router }: {
  profile: ReturnType<typeof useProfile>['profile']
  salvarProfile: ReturnType<typeof useProfile>['salvarProfile']
  router: ReturnType<typeof useRouter>
}) {
  // null = só leitura; string = rascunho em edição
  const [rascunhoNome, setRascunhoNome] = useState<string | null>(null)
  const [erroNome,  setErroNome ] = useState('')
  const [fotoNova,  setFotoNova ] = useState<{ file: File; url: string } | null>(null)
  const [email,     setEmail    ] = useState('')
  const [salvando,  setSalvando ] = useState(false)
  const [salvo,     setSalvo    ] = useState(false)
  const [enviandoFoto, setEnviandoFoto] = useState(false)
  const [erroFoto,  setErroFoto ] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const [salvandoSenha,setSalvandoSenha] = useState(false)
  const [erroSenha,    setErroSenha   ] = useState('')
  const [senhaOk,      setSenhaOk     ] = useState(false)

  const [showExcluir,  setShowExcluir ] = useState(false)
  const [excluindo,    setExcluindo   ] = useState(false)

  useEffect(() => {
    const sb = createClient()
    sb.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? ''))
  }, [])

  // libera a prévia da foto quando ela é trocada, salva ou cancelada
  useEffect(() => {
    if (fotoNova) return () => URL.revokeObjectURL(fotoNova.url)
  }, [fotoNova])

  const nome = profile?.nome ?? ''
  const nomeLimpo = rascunhoNome?.trim() ?? ''

  function cancelarNome() {
    setRascunhoNome(null)
    setErroNome('')
  }

  async function salvarNome(e: React.FormEvent) {
    e.preventDefault()
    if (!nomeLimpo || nomeLimpo === nome) return
    setErroNome('')
    setSalvando(true)
    const ok = await salvarProfile({ nome: nomeLimpo })
    setSalvando(false)
    if (!ok) { setErroNome(ERRO_SALVAR); return }
    setRascunhoNome(null)
    setSalvo(true)
    setTimeout(() => setSalvo(false), 2500)
  }

  function escolherFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''   // permite escolher o mesmo arquivo de novo depois de cancelar
    if (!file) return
    if (!file.type.startsWith('image/')) { setErroFoto('Selecione uma imagem.'); return }
    if (file.size > 3 * 1024 * 1024) { setErroFoto('A imagem deve ter até 3MB.'); return }
    setErroFoto('')
    setFotoNova({ file, url: URL.createObjectURL(file) })
  }

  async function salvarFoto() {
    if (!fotoNova || !profile) return
    setErroFoto('')
    setEnviandoFoto(true)
    try {
      const sb = createClient()
      const ext = fotoNova.file.name.split('.').pop() ?? 'png'
      const path = `${profile.id}/avatar.${ext}`
      const { error: erroUpload } = await sb.storage.from('avatars').upload(path, fotoNova.file, { upsert: true })
      if (erroUpload) throw erroUpload
      const { data } = sb.storage.from('avatars').getPublicUrl(path)
      const ok = await salvarProfile({ avatar_url: `${data.publicUrl}?t=${Date.now()}` })
      if (!ok) throw new Error('perfil não atualizado')
      setFotoNova(null)
    } catch {
      setErroFoto('Erro ao enviar a foto. Tente novamente.')
    }
    setEnviandoFoto(false)
  }

  async function enviarResetSenha() {
    setErroSenha('')
    if (!email) { setErroSenha('E-mail não carregado. Recarregue a página.'); return }
    setSalvandoSenha(true)
    const res = await fetch('/api/auth/recuperar-senha', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })
    const dados = await res.json().catch(() => ({}))
    setSalvandoSenha(false)
    if (!res.ok) {
      setErroSenha(res.status === 429 ? dados.error : 'Não foi possível enviar o e-mail. Tente novamente.')
      return
    }
    setSenhaOk(true)
    setTimeout(() => setSenhaOk(false), 5000)
  }

  async function excluirConta() {
    if (!profile) return
    setExcluindo(true)
    const sb = createClient()
    const uid = profile.id
    await Promise.all([
      sb.from('user_stats').delete().eq('id', uid),
      sb.from('user_activities').delete().eq('user_id', uid),
      sb.from('sessoes_tutora').delete().eq('user_id', uid),
      sb.from('sessoes_resumos').delete().eq('user_id', uid),
      sb.from('sessoes_flashcards').delete().eq('user_id', uid),
      sb.from('questoes_salvas').delete().eq('user_id', uid),
      sb.from('desempenho_questoes').delete().eq('user_id', uid),
      sb.from('planos_estudo').delete().eq('user_id', uid),
    ])
    await sb.from('user_profiles').delete().eq('id', uid)
    await sb.auth.signOut()
    router.push('/login')
  }

  const foto = fotoNova?.url ?? profile?.avatar_url

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

      {/* Cartão do perfil */}
      <section className="bg-bg-card rounded-2xl p-6 flex flex-col items-center text-center">
        <button
          onClick={() => fileRef.current?.click()}
          disabled={enviandoFoto}
          aria-label="Escolher nova foto de perfil"
          className="relative w-28 h-28 rounded-full overflow-hidden bg-brand flex items-center justify-center text-white text-4xl font-bold group"
        >
          {foto ? (
            <Image src={foto} alt="" width={112} height={112} className="w-full h-full object-cover" />
          ) : (
            nome[0]?.toUpperCase() ?? '?'
          )}
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <Camera size={20} className="text-white" />
          </div>
        </button>
        <input ref={fileRef} type="file" accept="image/*" onChange={escolherFoto} className="hidden" />

        <p className="text-text font-bold text-lg leading-tight mt-4 max-w-full break-words">{nome || 'Sem nome'}</p>
        <p className="text-text-muted text-sm mt-1 max-w-full break-all">{email}</p>

        {fotoNova ? (
          <div className="mt-4">
            <p className="text-text-muted text-xs mb-3">Usar esta foto no seu perfil?</p>
            <div className="flex justify-center gap-2">
              <button
                onClick={salvarFoto}
                disabled={enviandoFoto}
                className="botao-brand disabled:opacity-60 text-white font-semibold px-4 py-2 rounded-xl text-sm"
              >
                {enviandoFoto ? 'Enviando...' : 'Salvar foto'}
              </button>
              <button
                onClick={() => { setFotoNova(null); setErroFoto('') }}
                disabled={enviandoFoto}
                className="border border-border text-text-muted hover:text-text px-4 py-2 rounded-xl text-sm transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4">
            <button
              onClick={() => fileRef.current?.click()}
              className="text-text-muted hover:text-brand text-xs font-medium transition-colors"
            >
              Alterar foto
            </button>
            <p className="text-text-faint text-xs mt-1">JPG, PNG ou GIF, até 3MB</p>
          </div>
        )}
        {erroFoto && <p role="alert" className="text-red-500 text-xs mt-2">{erroFoto}</p>}

        <button
          onClick={async () => { const sb = createClient(); await sb.auth.signOut(); router.push('/login') }}
          className="w-full mt-6 flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-border text-text-muted hover:text-red-500 hover:border-red-400 text-sm transition-colors"
        >
          <LogOut size={14} /> Sair da conta
        </button>
      </section>

      <div className="lg:col-span-2 flex flex-col gap-6">

      {/* Informações pessoais */}
      <section className="bg-bg-card rounded-2xl p-6">
        <div className="flex items-center justify-between gap-2 mb-5">
          <div className="flex items-center gap-2">
            <User size={16} className="text-brand" />
            <h2 className="text-text font-semibold">Informações pessoais</h2>
          </div>
          {salvo && <AvisoSalvo>Nome salvo</AvisoSalvo>}
          {rascunhoNome === null && !salvo && (
            <BotaoEditar rotulo="Editar nome" onClick={() => setRascunhoNome(nome)} />
          )}
        </div>

        {rascunhoNome === null ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex flex-col gap-1.5 min-w-0">
              <Rotulo>Nome completo</Rotulo>
              <p className="text-text text-sm break-words">{nome || 'Não informado'}</p>
            </div>
            <div className="flex flex-col gap-1.5 min-w-0">
              <Rotulo>E-mail</Rotulo>
              <p className="text-text text-sm break-all">{email}</p>
            </div>
          </div>
        ) : (
          <form
            onSubmit={salvarNome}
            onKeyDown={e => { if (e.key === 'Escape' && !salvando) cancelarNome() }}
            className="flex flex-col gap-4"
          >
            <label className="flex flex-col gap-1.5">
              <Rotulo>Nome completo</Rotulo>
              <input
                autoFocus
                value={rascunhoNome}
                onChange={e => setRascunhoNome(e.target.value)}
                disabled={salvando}
                maxLength={100}
                autoComplete="name"
                placeholder="Seu nome"
                className="bg-bg border border-border rounded-xl px-4 py-2.5 text-text text-sm placeholder:text-text-faint focus:outline-none focus:border-brand transition-colors"
              />
            </label>
            {erroNome && <p role="alert" className="text-red-500 text-sm">{erroNome}</p>}
            <BotoesEdicao
              salvando={salvando}
              podeSalvar={nomeLimpo !== '' && nomeLimpo !== nome}
              rotulo="Salvar nome"
              onCancelar={cancelarNome}
            />
          </form>
        )}
      </section>

      {/* Alterar senha — fluxo seguro por e-mail */}
      <section className="bg-bg-card rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-2">
          <Lock size={16} className="text-brand" />
          <h2 className="text-text font-semibold">Senha e segurança</h2>
        </div>
        <p className="text-text-muted text-sm mb-5">
          Por segurança, a troca de senha é feita por e-mail. Enviaremos um link seguro para{' '}
          {email ? <span className="text-text font-medium">{email}</span> : 'o seu endereço'}; abra o link
          e defina a nova senha. Ninguém consegue alterar sua senha sem acesso ao seu e-mail.
        </p>
        {erroSenha && <p className="text-red-500 text-sm mb-3 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2.5 max-w-md">{erroSenha}</p>}
        {senhaOk && (
          <p className="text-green-600 dark:text-green-400 text-sm mb-3 bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-2.5 max-w-md flex items-center gap-2">
            <Check size={14} /> Link enviado! Verifique sua caixa de entrada.
          </p>
        )}
        <button
          onClick={enviarResetSenha}
          disabled={salvandoSenha}
          className="flex items-center gap-2 border border-border hover:border-brand text-text-muted hover:text-text disabled:opacity-50 font-medium px-5 py-2.5 rounded-xl text-sm transition-colors"
        >
          {salvandoSenha
            ? <><div className="w-4 h-4 border-2 border-border border-t-brand rounded-full animate-spin" /> Enviando...</>
            : <><Lock size={14} /> Enviar link de redefinição</>
          }
        </button>
      </section>

      {/* Excluir conta */}
      <section className="bg-bg-card rounded-2xl p-6 border border-red-500/20">
        <div className="flex items-center gap-2 mb-2">
          <Trash2 size={16} className="text-red-500" />
          <h2 className="text-text font-semibold">Excluir conta</h2>
        </div>
        <p className="text-text-muted text-sm mb-4">
          Essa ação apaga permanentemente seus dados (perfil, progresso, histórico e planos). Não é possível desfazer.
        </p>
        <button
          onClick={() => setShowExcluir(true)}
          className="flex items-center gap-2 border border-red-500/30 text-red-500 hover:bg-red-500 hover:text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors"
        >
          <Trash2 size={14} /> Excluir minha conta
        </button>
      </section>

      </div>

      {showExcluir && (
        <ModalConfirmar
          titulo="Excluir conta permanentemente?"
          cancelar="Cancelar"
          confirmar="Excluir"
          ocupado={excluindo}
          onCancelar={() => setShowExcluir(false)}
          onConfirmar={excluirConta}
        >
          Todos os seus dados serão apagados e você será desconectado. Essa ação não pode ser desfeita.
        </ModalConfirmar>
      )}
    </div>
  )
}

// ─── Aba: Meus Estudos ─────────────────────────────────────────────────────────

function MeusEstudos({ profile, salvarProfile }: {
  profile: ReturnType<typeof useProfile>['profile']
  salvarProfile: ReturnType<typeof useProfile>['salvarProfile']
}) {
  const [editando,   setEditando  ] = useState(false)
  const [vestibular, setVestibular] = useState('')
  const [ano,        setAno       ] = useState('')
  const [materias,   setMaterias  ] = useState<string[]>([])
  const [salvando,   setSalvando  ] = useState(false)
  const [salvo,      setSalvo     ] = useState(false)
  const [erro,       setErro      ] = useState('')

  const materiasSalvas = profile?.materias_prioritarias ?? []

  function editar() {
    setVestibular(profile?.vestibular_principal ?? '')
    setAno(profile?.ano_prova ?? '')
    setMaterias(materiasSalvas)
    setErro('')
    setSalvo(false)
    setEditando(true)
  }

  function toggleMateria(m: string) {
    setMaterias(prev => prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m])
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    setSalvando(true)
    const ok = await salvarProfile({
      vestibular_principal: vestibular.trim(),
      ano_prova: ano,
      materias_prioritarias: materias,
    })
    setSalvando(false)
    if (!ok) { setErro(ERRO_SALVAR); return }
    setEditando(false)
    setSalvo(true)
    setTimeout(() => setSalvo(false), 2500)
  }

  const mudou =
    vestibular.trim() !== (profile?.vestibular_principal ?? '') ||
    ano !== (profile?.ano_prova ?? '') ||
    [...materias].sort().join() !== [...materiasSalvas].sort().join()

  const chip = (ligado: boolean) =>
    `flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
      ligado
        ? 'botao-brand border-brand'
        : 'border-border text-text-muted hover:border-brand hover:text-text'
    }`

  return (
    <section className="bg-bg-card rounded-2xl p-6">
      <div className="flex items-center justify-between gap-2 mb-6">
        <div className="flex items-center gap-2">
          <GraduationCap size={16} className="text-brand" />
          <h2 className="text-text font-semibold">{editando ? 'Editar meus estudos' : 'Meus estudos'}</h2>
        </div>
        {salvo && <AvisoSalvo>Alterações salvas</AvisoSalvo>}
        {!editando && !salvo && <BotaoEditar rotulo="Editar meus estudos" onClick={editar} />}
      </div>

      {!editando ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-7">
          <div className="flex flex-col gap-1.5 min-w-0">
            <Rotulo>Vestibular principal</Rotulo>
            <p className="text-text text-2xl font-bold tracking-tight break-words">{profile?.vestibular_principal || '—'}</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <Rotulo>Ano previsto da prova</Rotulo>
            <p className="text-text text-2xl font-bold tracking-tight">{profile?.ano_prova || '—'}</p>
          </div>
          <div className="sm:col-span-2 flex flex-col gap-2.5 border-t border-border pt-6">
            <Rotulo>Matérias prioritárias</Rotulo>
            {materiasSalvas.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {materiasSalvas.map(m => (
                  <li key={m} className="bg-bg-hover text-text text-sm px-3 py-1.5 rounded-lg">{m}</li>
                ))}
              </ul>
            ) : (
              <p className="text-text-muted text-sm">Nenhuma matéria escolhida.</p>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={salvar} className="flex flex-col gap-7">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
            <fieldset disabled={salvando} className="min-w-0">
              <legend className="mb-3"><Rotulo>Vestibular principal</Rotulo></legend>
              <div className="flex flex-wrap gap-2">
                {VESTIBULARES.map(v => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={vestibular === v}
                    onClick={() => setVestibular(vestibular === v ? '' : v)}
                    className={chip(vestibular === v)}
                  >
                    {v}
                  </button>
                ))}
              </div>
              {!VESTIBULARES.includes(vestibular) && (
                <input
                  value={vestibular}
                  onChange={e => setVestibular(e.target.value)}
                  maxLength={60}
                  aria-label="Outro vestibular"
                  placeholder="Ou escreva outro vestibular..."
                  className="mt-3 w-full bg-bg border border-border rounded-xl px-4 py-2.5 text-text text-sm placeholder:text-text-faint focus:outline-none focus:border-brand transition-colors"
                />
              )}
            </fieldset>

            <fieldset disabled={salvando} className="min-w-0">
              <legend className="mb-3"><Rotulo>Ano previsto da prova</Rotulo></legend>
              <div className="flex flex-wrap gap-2">
                {ANOS_PROVA.map(a => (
                  <button
                    key={a}
                    type="button"
                    aria-pressed={ano === a}
                    onClick={() => setAno(ano === a ? '' : a)}
                    className={chip(ano === a)}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          <fieldset disabled={salvando} className="min-w-0">
            <legend className="mb-3"><Rotulo>Matérias prioritárias</Rotulo></legend>
            <div className="flex flex-wrap gap-2">
              {MATERIAS.map(m => {
                const on = materias.includes(m)
                return (
                  <button key={m} type="button" aria-pressed={on} onClick={() => toggleMateria(m)} className={chip(on)}>
                    {on && <Check size={12} />}
                    {m}
                  </button>
                )
              })}
            </div>
          </fieldset>

          {erro && <p role="alert" className="text-red-500 text-sm">{erro}</p>}
          <BotoesEdicao
            salvando={salvando}
            podeSalvar={mudou}
            rotulo="Salvar alterações"
            onCancelar={() => setEditando(false)}
          />
        </form>
      )}
    </section>
  )
}

// ─── Aba: Assinatura ───────────────────────────────────────────────────────────

function Assinatura({ profile, salvarProfile, reload }: {
  profile: ReturnType<typeof useProfile>['profile']
  salvarProfile: ReturnType<typeof useProfile>['salvarProfile']
  reload: () => void
}) {
  const [creditos,    setCreditos   ] = useState<{ saldo: number; totais: number } | null>(null)
  const [showCancelar,setShowCancelar] = useState(false)
  const [cancelando,  setCancelando ] = useState(false)
  const [erroCancelar,setErroCancelar] = useState('')

  const carregarUso = useCallback(async () => {
    if (!profile) return
    const sb = createClient()
    // dispara a renovação se estiver vencida, depois lê a linha (RLS permite
    // ler a própria); a escrita fica toda nas funções SECURITY DEFINER
    await sb.rpc('saldo_creditos')
    const { data } = await sb
      .from('creditos_usuario')
      .select('saldo, creditos_totais')
      .eq('user_id', profile.id)
      .single()
    setCreditos(data ? { saldo: data.saldo, totais: data.creditos_totais } : null)
  }, [profile])

  useEffect(() => { carregarUso() }, [carregarUso])

  const planoAtual = PLANOS.find(p => p.id === profile?.plano) ?? PLANOS[0]
  const usados = creditos ? creditos.totais - creditos.saldo : null
  const pct = creditos === null || creditos.totais === 0
    ? 0
    : Math.min(100, Math.round(((creditos.totais - creditos.saldo) / creditos.totais) * 100))

  async function cancelarAssinatura() {
    setErroCancelar('')
    setCancelando(true)
    const ok = await salvarProfile({ plano: 'gratuito' })
    setCancelando(false)
    if (!ok) { setErroCancelar('Não foi possível cancelar. Tente novamente.'); return }
    setShowCancelar(false)
    reload()
  }

  const PlanoIcon = planoAtual.id === 'premium' ? Crown : planoAtual.id === 'plus' ? Zap : CreditCard

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

      {/* Plano atual */}
      <section className="bg-bg-card rounded-2xl p-6">
        <div className="flex items-center justify-between gap-2 mb-5">
          <div className="flex items-center gap-2">
            <CreditCard size={16} className="text-brand" />
            <h2 className="text-text font-semibold">Plano atual</h2>
          </div>
          <Link
            href="/dashboard/planos"
            className="text-text-muted hover:text-brand text-xs font-medium px-2.5 py-1.5 -my-1 rounded-lg hover:bg-bg-hover transition-colors"
          >
            Ver planos
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-brand-soft rounded-2xl flex items-center justify-center flex-shrink-0">
            <PlanoIcon size={20} className="text-brand" />
          </div>
          <div>
            <p className="text-text font-bold text-lg leading-tight">{planoAtual.nome}</p>
            <p className="text-text-muted text-sm">
              {planoAtual.id === 'gratuito' ? planoAtual.desc : `${planoAtual.preco} · ${planoAtual.desc}`}
            </p>
          </div>
        </div>
        {planoAtual.id !== 'gratuito' && (
          <button
            onClick={() => { setErroCancelar(''); setShowCancelar(true) }}
            className="mt-5 text-text-muted hover:text-red-500 text-xs transition-colors"
          >
            Cancelar assinatura
          </button>
        )}
      </section>

      {/* Uso do mês */}
      <section className="bg-bg-card rounded-2xl p-6">
        <div className="flex items-center justify-between flex-wrap gap-x-4 gap-y-1 mb-4">
          <h2 className="text-text font-semibold">Uso de IA este mês</h2>
          <span className="text-text-muted text-sm tabular-nums">
            {usados === null ? '—' : usados.toLocaleString('pt-BR')} / {creditos ? creditos.totais.toLocaleString('pt-BR') : '—'} créditos
          </span>
        </div>
        <div className="h-2.5 bg-bg-hover rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-amber-500' : 'bg-brand'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-text-faint text-xs mt-2.5">
          {creditos
            ? `Restam ${creditos.saldo.toLocaleString('pt-BR')} créditos. Cada resumo, flashcard, questão ou mensagem da IA Tutora consome créditos; o saldo renova todo mês.`
            : 'Cada resumo, flashcard, questão ou mensagem da IA Tutora consome créditos; o saldo renova todo mês.'}
        </p>
      </section>

      {showCancelar && (
        <ModalConfirmar
          titulo="Cancelar assinatura?"
          cancelar="Manter plano"
          confirmar="Cancelar assinatura"
          ocupado={cancelando}
          erro={erroCancelar}
          onCancelar={() => setShowCancelar(false)}
          onConfirmar={cancelarAssinatura}
        >
          Você voltará para o plano Gratuito imediatamente e perderá os benefícios do plano {planoAtual.nome}.
        </ModalConfirmar>
      )}
    </div>
  )
}
