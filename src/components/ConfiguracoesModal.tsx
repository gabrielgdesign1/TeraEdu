'use client'

import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState, useCallback, type ReactNode } from "react"
import {
  LogOut, User, GraduationCap, CreditCard, Camera, Check, Crown, Zap, Pencil, X,
  Flame, FileQuestion, Target, Clock, Layers, Trophy,
} from "lucide-react"
import type { useProfile } from "@/hooks/useProfile"
import { useStats } from "@/hooks/useStats"
import { ModalConfirmar } from "@/components/ModalConfirmar"
import { createClient } from "@/lib/supabase"
import { useRouter } from "next/navigation"

type Perfil = ReturnType<typeof useProfile>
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

const ABAS = [
  { id: 'conta'      as Aba, label: 'Conta',        icon: User          },
  { id: 'estudos'    as Aba, label: 'Meus estudos', icon: GraduationCap },
  { id: 'assinatura' as Aba, label: 'Assinatura',   icon: CreditCard    },
]

/** Monte só quando for abrir: o <dialog> nativo cuida do foco, do Esc e de ficar acima de tudo. */
export function ConfiguracoesModal({ profile, loading, salvarProfile, onFechar }: {
  profile: Perfil['profile']
  loading: boolean
  salvarProfile: Perfil['salvarProfile']
  onFechar: () => void
}) {
  const [aba, setAba] = useState<Aba>('conta')
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    // sem transform aqui: ele prenderia o ModalConfirmar (position fixed) dentro do painel
    <dialog
      ref={dialogRef}
      aria-label="Configurações"
      onCancel={e => { if (e.target === e.currentTarget) { e.preventDefault(); onFechar() } }}
      onMouseDown={e => { if (e.target === e.currentTarget) onFechar() }}
      className="m-auto w-full h-dvh max-w-none max-h-none md:w-[calc(100%-3rem)] md:max-w-4xl md:h-[min(640px,calc(100dvh-3rem))] overflow-hidden bg-bg-card text-text md:border md:border-border md:rounded-2xl shadow-2xl backdrop:bg-black/60 transition-opacity duration-200 starting:opacity-0"
    >
      <div className="flex flex-col md:flex-row h-full">
        <div className="flex-shrink-0 md:w-52 bg-bg border-b md:border-b-0 md:border-r border-border p-3 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={onFechar}
              aria-label="Fechar configurações"
              className="w-9 h-9 flex items-center justify-center rounded-lg text-text-muted hover:text-text hover:bg-bg-hover transition-colors"
            >
              <X size={18} />
            </button>
            <span className="md:hidden font-semibold">Configurações</span>
          </div>
          <nav aria-label="Seções das configurações" className="flex md:flex-col gap-1">
            {ABAS.map(t => (
              <button
                key={t.id}
                onClick={() => setAba(t.id)}
                aria-current={aba === t.id ? 'page' : undefined}
                className={`flex-1 md:flex-none flex items-center justify-center md:justify-start gap-2 md:gap-3 px-2 md:px-3 h-10 rounded-lg text-[13px] md:text-sm font-medium whitespace-nowrap transition-colors ${
                  aba === t.id ? 'bg-bg-hover text-text' : 'text-text-muted hover:text-text hover:bg-bg-hover/60'
                }`}
              >
                <t.icon size={16} className="flex-shrink-0" />
                {t.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex-1 min-w-0 min-h-0 overflow-y-auto overscroll-contain px-5 py-6 md:px-8 md:py-7">
          {loading ? (
            <p role="status" className="text-text-muted text-sm">Carregando...</p>
          ) : (
            <>
              {aba === 'conta'      && <MinhaConta  profile={profile} salvarProfile={salvarProfile} />}
              {aba === 'estudos'    && <MeusEstudos profile={profile} salvarProfile={salvarProfile} onFechar={onFechar} />}
              {aba === 'assinatura' && <Assinatura  profile={profile} salvarProfile={salvarProfile} onFechar={onFechar} />}
            </>
          )}
        </div>
      </div>
    </dialog>
  )
}

// ─── Peças compartilhadas ──────────────────────────────────────────────────────

const ERRO_SALVAR = 'Não foi possível salvar. Verifique sua conexão e tente novamente.'

function Titulo({ children, acao }: { children: ReactNode; acao?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 min-h-8 mb-5">
      <h2 className="text-text text-lg font-bold tracking-tight">{children}</h2>
      {acao}
    </div>
  )
}

/** Linha de configuração: o que é, o valor atual e a ação à direita. */
function Linha({ titulo, children, acao }: { titulo: string; children: ReactNode; acao?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4 border-t border-border">
      <div className="min-w-0">
        <p className="text-text text-sm font-medium">{titulo}</p>
        <div className="text-text-muted text-sm mt-0.5 break-words">{children}</div>
      </div>
      {acao && <div className="flex-shrink-0">{acao}</div>}
    </div>
  )
}

const BOTAO_LINHA = 'border border-border text-text-muted hover:text-text hover:border-border-strong disabled:opacity-50 text-xs font-medium px-3.5 py-2 rounded-lg transition-colors'

function Rotulo({ children }: { children: ReactNode }) {
  return <span className="text-text-muted text-xs font-medium uppercase tracking-wider">{children}</span>
}

/** Botão pequeno que abre a edição; de resto a tela só mostra os dados. */
function BotaoEditar({ rotulo, onClick }: { rotulo: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={rotulo}
      className="flex-shrink-0 flex items-center gap-1.5 text-text-muted hover:text-brand text-xs font-medium px-2.5 py-2.5 -my-1 rounded-lg hover:bg-bg-hover transition-colors"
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

function MinhaConta({ profile, salvarProfile }: {
  profile: Perfil['profile']
  salvarProfile: Perfil['salvarProfile']
}) {
  const router = useRouter()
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
    <div>
      <Titulo>Conta</Titulo>

      <div className="flex flex-wrap items-center gap-4 pb-6">
        <button
          onClick={() => fileRef.current?.click()}
          disabled={enviandoFoto}
          aria-label="Escolher nova foto de perfil"
          className="relative w-16 h-16 flex-shrink-0 rounded-full overflow-hidden bg-brand flex items-center justify-center text-white text-2xl font-bold group"
        >
          {foto ? (
            <Image src={foto} alt="" width={64} height={64} className="w-full h-full object-cover" />
          ) : (
            nome[0]?.toUpperCase() ?? '?'
          )}
          <span className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <Camera size={17} />
          </span>
        </button>
        <input ref={fileRef} type="file" accept="image/*" onChange={escolherFoto} className="hidden" />

        <div className="min-w-0 flex-1">
          <p className="text-text font-semibold break-words">{nome || 'Sem nome'}</p>
          <p className="text-text-muted text-xs mt-0.5">
            {fotoNova ? 'Usar esta foto no seu perfil?' : 'Foto em JPG, PNG ou GIF, até 3MB'}
          </p>
          {erroFoto && <p role="alert" className="text-red-500 text-xs mt-1">{erroFoto}</p>}
        </div>

        {fotoNova ? (
          <div className="flex gap-2">
            <button onClick={salvarFoto} disabled={enviandoFoto} className="botao-brand disabled:opacity-60 text-xs font-semibold px-3.5 py-2 rounded-lg">
              {enviandoFoto ? 'Enviando...' : 'Salvar foto'}
            </button>
            <button onClick={() => { setFotoNova(null); setErroFoto('') }} disabled={enviandoFoto} className={BOTAO_LINHA}>
              Cancelar
            </button>
          </div>
        ) : (
          <button onClick={() => fileRef.current?.click()} className={BOTAO_LINHA}>Alterar foto</button>
        )}
      </div>

      {rascunhoNome === null ? (
        <Linha
          titulo="Nome completo"
          acao={salvo
            ? <AvisoSalvo>Nome salvo</AvisoSalvo>
            : <BotaoEditar rotulo="Editar nome" onClick={() => setRascunhoNome(nome)} />}
        >
          {nome || 'Não informado'}
        </Linha>
      ) : (
        <form
          onSubmit={salvarNome}
          onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); if (!salvando) cancelarNome() } }}
          className="flex flex-col gap-3 py-4 border-t border-border"
        >
          <label className="flex flex-col gap-2">
            <span className="text-text text-sm font-medium">Nome completo</span>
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

      <Linha titulo="E-mail">{email}</Linha>

      <Linha
        titulo="Senha"
        acao={
          <button onClick={enviarResetSenha} disabled={salvandoSenha || senhaOk} className={BOTAO_LINHA}>
            {salvandoSenha ? 'Enviando...' : 'Enviar link'}
          </button>
        }
      >
        {erroSenha
          ? <span role="alert" className="text-red-500">{erroSenha}</span>
          : senhaOk
          ? <AvisoSalvo>Link enviado. Verifique sua caixa de entrada.</AvisoSalvo>
          : 'Para trocar, enviamos um link seguro para o seu e-mail.'}
      </Linha>

      <Linha
        titulo="Sair da conta"
        acao={
          <button
            onClick={async () => { await createClient().auth.signOut(); router.push('/login') }}
            className={`${BOTAO_LINHA} flex items-center gap-1.5`}
          >
            <LogOut size={13} /> Sair
          </button>
        }
      >
        Encerra a sessão neste navegador.
      </Linha>

      <Linha
        titulo="Excluir conta"
        acao={
          <button
            onClick={() => setShowExcluir(true)}
            className="border border-red-500/30 text-red-500 hover:bg-red-500 hover:text-white text-xs font-medium px-3.5 py-2 rounded-lg transition-colors"
          >
            Excluir
          </button>
        }
      >
        Apaga seus dados para sempre. Não dá para desfazer.
      </Linha>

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

function MeusEstudos({ profile, salvarProfile, onFechar }: {
  profile: Perfil['profile']
  salvarProfile: Perfil['salvarProfile']
  onFechar: () => void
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
    <div>
      <Titulo
        acao={salvo
          ? <AvisoSalvo>Alterações salvas</AvisoSalvo>
          : !editando && <BotaoEditar rotulo="Editar meus estudos" onClick={editar} />}
      >
        {editando ? 'Editar meus estudos' : 'Meus estudos'}
      </Titulo>

      {!editando ? (
        <>
        <div className="grid grid-cols-2 gap-x-6 gap-y-5">
          <div className="flex flex-col gap-1.5 min-w-0">
            <Rotulo>Vestibular principal</Rotulo>
            <p className="text-text text-xl font-bold tracking-tight break-words">{profile?.vestibular_principal || '—'}</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <Rotulo>Ano da prova</Rotulo>
            <p className="text-text text-xl font-bold tracking-tight">{profile?.ano_prova || '—'}</p>
          </div>
          <div className="col-span-2 flex flex-col gap-2.5">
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
        <Estatisticas onFechar={onFechar} />
        </>
      ) : (
        <form
          onSubmit={salvar}
          onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); if (!salvando) setEditando(false) } }}
          className="flex flex-col gap-6"
        >
          <div className="flex flex-col gap-6">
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
              <legend className="mb-3"><Rotulo>Ano da prova</Rotulo></legend>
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
    </div>
  )
}

function Estatisticas({ onFechar }: { onFechar: () => void }) {
  const { stats, loading } = useStats()
  // null = ainda sem questões corrigidas para calcular
  const [acerto, setAcerto] = useState<number | null>(null)

  useEffect(() => {
    const sb = createClient()
    sb.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      const { data } = await sb.from('desempenho_questoes').select('acertos, total').eq('user_id', user.id)
      const total = (data ?? []).reduce((soma, r) => soma + r.total, 0)
      const acertos = (data ?? []).reduce((soma, r) => soma + r.acertos, 0)
      if (total > 0) setAcerto(Math.round((acertos / total) * 100))
    })
  }, [])

  const dias = (n: number) => `${n} ${n === 1 ? 'dia' : 'dias'}`
  const itens = [
    { icone: Flame,        rotulo: 'Sequência atual',       valor: dias(stats.sequencia_dias) },
    { icone: Trophy,       rotulo: 'Maior sequência',       valor: dias(stats.sequencia_maxima ?? 0) },
    { icone: Clock,        rotulo: 'Tempo de estudo',       valor: `${(stats.minutos_total / 60).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}h` },
    { icone: FileQuestion, rotulo: 'Questões respondidas',  valor: stats.questoes_total.toLocaleString('pt-BR') },
    { icone: Target,       rotulo: 'Taxa de acerto',        valor: acerto === null ? '—' : `${acerto}%` },
    { icone: Layers,       rotulo: 'Flashcards estudados',  valor: stats.flashcards_total.toLocaleString('pt-BR') },
  ]

  return (
    <div className="border-t border-border mt-6 pt-5">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h3 className="text-text text-sm font-semibold">Seu progresso</h3>
        <Link href="/dashboard/desempenho" onClick={onFechar} className="text-text-muted hover:text-brand text-xs font-medium transition-colors">
          Ver desempenho
        </Link>
      </div>
      <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {itens.map(({ icone: Icone, rotulo, valor }) => (
          <div key={rotulo} className="bg-bg border border-border rounded-xl p-4">
            <dt className="flex items-center gap-2 text-text-muted text-xs">
              <Icone size={14} className="text-brand flex-shrink-0" /> {rotulo}
            </dt>
            <dd className="text-text text-xl font-bold tabular-nums mt-1.5">{loading ? '—' : valor}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

// ─── Aba: Assinatura ───────────────────────────────────────────────────────────

function Assinatura({ profile, salvarProfile, onFechar }: {
  profile: Perfil['profile']
  salvarProfile: Perfil['salvarProfile']
  onFechar: () => void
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
  }

  const PlanoIcon = planoAtual.id === 'premium' ? Crown : planoAtual.id === 'plus' ? Zap : CreditCard

  return (
    <div>
      <Titulo
        acao={
          <Link
            href="/dashboard/planos"
            onClick={onFechar}
            className="text-text-muted hover:text-brand text-xs font-medium px-2.5 py-2.5 rounded-lg hover:bg-bg-hover transition-colors"
          >
            Ver planos
          </Link>
        }
      >
        Assinatura
      </Titulo>

      {/* Plano atual */}
      <section className="pb-6">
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
            className="mt-3 -ml-2 px-2 py-2.5 text-text-muted hover:text-red-500 text-xs transition-colors"
          >
            Cancelar assinatura
          </button>
        )}
      </section>

      {/* Uso do mês */}
      <section className="border-t border-border pt-6">
        <div className="flex items-center justify-between flex-wrap gap-x-4 gap-y-1 mb-4">
          <h3 className="text-text text-sm font-semibold">Uso de IA este mês</h3>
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
