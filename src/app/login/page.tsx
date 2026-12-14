'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTheme } from 'next-themes'
import { motion } from 'framer-motion'
import { flutuar } from '@/lib/flutuar'
import { createClient } from '@/lib/supabase'
import {
  Sun, Moon, Mail, Lock, User, Eye, EyeOff, ArrowRight, ArrowLeft,
  Sparkles, MessageCircle, Flame, Trophy,
} from 'lucide-react'

const EASE = [0.22, 1, 0.36, 1] as const

// forma de login usada por último neste navegador (só para mostrar a tag "Último usado")
const CHAVE_ULTIMO = 'ultimo_login'

function TagUltimo() {
  return (
    <span className="absolute -top-2.5 right-3 bg-brand text-white text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-sm">
      Último usado
    </span>
  )
}

export default function Login() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nome, setNome] = useState('')
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState('')
  const [aceite, setAceite] = useState(false)
  const [etapa, setEtapa] = useState<'escolha' | 'email'>('escolha')
  const [ultimo, setUltimo] = useState<string | null>(null)

  useEffect(() => {
    setMounted(true)
    setUltimo(localStorage.getItem(CHAVE_ULTIMO))
    // o middleware manda pra cá com ?erro=indisponivel quando o Supabase não responde
    const erroUrl = new URLSearchParams(window.location.search).get('erro')
    if (erroUrl === 'indisponivel') {
      setErro('Estamos com instabilidade para acessar sua conta. Tente novamente em alguns minutos.')
    } else if (erroUrl === 'google') {
      setErro('Não foi possível entrar com o Google. Tente novamente.')
    }
  }, [])

  const [mensagem, setMensagem] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter()

  async function handleSubmit() {
    setLoading(true)
    setErro('')
    setMensagem('')

    if (isLogin) {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const dados = await res.json().catch(() => ({}))
      if (!res.ok) {
        setErro(res.status === 429 || res.status === 503 ? dados.error : 'E-mail ou senha incorretos.')
      } else {
        localStorage.setItem(CHAVE_ULTIMO, 'email')
        router.push('/dashboard')
        router.refresh()
      }
    } else {
      if (!aceite) {
        setErro('Para criar a conta, aceite os Termos de uso e a Política de privacidade.')
        setLoading(false)
        return
      }
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, nome, aceite }),
      })
      const dados = await res.json().catch(() => ({}))
      if (!res.ok) {
        setErro(res.status === 429 ? dados.error : 'Erro ao criar conta. Tente novamente.')
      } else {
        localStorage.setItem(CHAVE_ULTIMO, 'email')
        setMensagem('Conta criada! Verifique seu e-mail para confirmar.')
      }
    }
    setLoading(false)
  }

  async function entrarComGoogle() {
    setErro('')
    setLoading(true)
    localStorage.setItem(CHAVE_ULTIMO, 'google')
    const { error } = await createClient().auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
    // sucesso = o navegador já está indo para o Google; só chega aqui se falhou
    if (error) {
      setErro('Não foi possível entrar com o Google. Tente novamente.')
      setLoading(false)
    }
  }

  async function handleForgotPassword() {
    setErro('')
    setMensagem('')
    if (!email) { setErro('Digite seu e-mail acima para receber o link de redefinição.'); return }
    setLoading(true)
    const res = await fetch('/api/auth/recuperar-senha', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })
    const dados = await res.json().catch(() => ({}))
    setLoading(false)
    if (!res.ok) {
      setErro(res.status === 429 ? dados.error : 'Não foi possível enviar o e-mail. Verifique o endereço e tente novamente.')
    } else {
      setMensagem('Enviamos um link de redefinição para o seu e-mail. Verifique a caixa de entrada.')
    }
  }

  const inputCls = "w-full bg-bg border border-border rounded-xl pl-11 pr-4 py-3.5 text-text text-sm placeholder:text-text-faint focus:outline-none focus:border-brand/70 focus:ring-4 focus:ring-brand/10 transition-all"

  return (
    <main className="min-h-dvh bg-bg flex app-atmosphere">

      {/* ══════════ Coluna do formulário ══════════ */}
      <div className="relative flex-1 flex flex-col items-center justify-center px-5 py-10">

        {/* toggle de tema */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label="Alternar tema"
          className="absolute top-5 right-5 w-10 h-10 rounded-xl border border-border/60 bg-bg-card/60 backdrop-blur-sm hover:bg-bg-hover flex items-center justify-center text-text-muted hover:text-text transition-colors cursor-pointer"
        >
          {mounted && theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        <motion.div
          className="w-full max-w-[400px]"
          initial={{ opacity: 0, transform: 'translateY(24px)' }}
          animate={{ opacity: 1, transform: 'translateY(0px)' }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          {/* logo */}
          <div className="flex items-center gap-2.5 mb-10">
            <div className="relative">
              <div className="absolute inset-0 bg-brand/40 blur-lg rounded-full" />
              <Image src="/TeraEdu-logo-orange.webp" alt="TeraEdu" width={34} height={34} className="relative" />
            </div>
            <span className="text-text font-bold text-xl tracking-tight">TeraEdu</span>
          </div>

          {etapa === 'escolha' ? (
            <>
              {/* título */}
              <h1 className="text-text text-[2rem] font-black tracking-tight leading-tight mb-2">
                Bem-vindo ao <span className="text-gradient-brand">TeraEdu</span>
              </h1>
              <p className="text-text-muted text-sm mb-9">Entre ou crie sua conta grátis para continuar.</p>

              <div className="flex flex-col gap-3">
                {/* Google = opção principal */}
                <button
                  type="button"
                  onClick={entrarComGoogle}
                  disabled={loading}
                  className="relative w-full flex items-center justify-center gap-3 bg-[#131314] text-white dark:bg-white dark:text-[#1f1f1f] border border-black/10 shadow-[0_8px_24px_rgba(0,0,0,0.12)] hover:shadow-[0_10px_28px_rgba(0,0,0,0.18)] hover:-translate-y-px disabled:opacity-50 font-semibold text-[15px] py-4 rounded-2xl transition-all cursor-pointer"
                >
                  <svg width="19" height="19" viewBox="0 0 48 48" aria-hidden="true">
                    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
                    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
                    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
                    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
                  </svg>
                  Continuar com Google
                  {ultimo === 'google' && <TagUltimo />}
                </button>

                <button
                  type="button"
                  onClick={() => { setEtapa('email'); setErro('') }}
                  disabled={loading}
                  className="relative w-full flex items-center justify-center gap-3 bg-bg-card border border-border hover:bg-bg-hover disabled:opacity-50 text-text font-medium text-[15px] py-4 rounded-2xl transition-colors cursor-pointer"
                >
                  <Mail size={17} className="text-text-muted" />
                  Continuar com e-mail
                  {ultimo === 'email' && <TagUltimo />}
                </button>

                {erro && <p className="text-red-500 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2.5">{erro}</p>}

                <p className="text-text-faint text-[11px] leading-relaxed text-center mt-1">
                  Ao continuar, você aceita os <Link href="/termos" target="_blank" className="underline hover:text-text">Termos de uso</Link> e
                  a <Link href="/privacidade" target="_blank" className="underline hover:text-text">Política de privacidade</Link> e confirma ter 13 anos ou mais.
                </p>
              </div>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => { setEtapa('escolha'); setErro(''); setMensagem('') }}
                className="flex items-center gap-1.5 text-text-muted hover:text-text text-sm mb-6 cursor-pointer"
              >
                <ArrowLeft size={15} /> Outras opções
              </button>

              {/* título */}
              <h1 className="text-text text-[2rem] font-black tracking-tight leading-tight mb-2">
                {isLogin ? (
                  <>Bem-vindo <span className="text-gradient-brand">de volta</span></>
                ) : (
                  <>Crie sua conta <span className="text-gradient-brand">grátis</span></>
                )}
              </h1>
              <p className="text-text-muted text-sm mb-9">
                {isLogin ? 'Entre na sua conta para continuar estudando.' : 'Comece a estudar com IA hoje mesmo.'}
              </p>

              <div className="flex flex-col gap-4">
                {!isLogin && (
                  <div>
                    <label className="text-text-muted text-xs font-medium uppercase tracking-wider mb-2 block">Nome completo</label>
                    <div className="relative">
                      <User size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-faint pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Seu nome"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        autoComplete="name"
                        className={inputCls}
                      />
                    </div>
                  </div>
                )}
                <div>
                  <label className="text-text-muted text-xs font-medium uppercase tracking-wider mb-2 block">E-mail</label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-faint pointer-events-none" />
                    <input
                      type="email"
                      placeholder="seu@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-text-muted text-xs font-medium uppercase tracking-wider mb-2 block">Senha</label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-faint pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete={isLogin ? 'current-password' : 'new-password'}
                      className={`${inputCls} pr-12`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(v => !v)}
                      aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-text-faint hover:text-text transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {isLogin && (
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="accent-brand w-4 h-4" />
                      <span className="text-text-muted text-sm">Lembrar de mim</span>
                    </label>
                    <button type="button" onClick={handleForgotPassword} className="text-brand text-sm hover:underline cursor-pointer">Esqueci a senha</button>
                  </div>
                )}

                {!isLogin && (
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={aceite}
                      onChange={(e) => setAceite(e.target.checked)}
                      className="accent-brand w-4 h-4 mt-0.5 shrink-0"
                    />
                    <span className="text-text-muted text-xs leading-relaxed">
                      Li e aceito os <Link href="/termos" target="_blank" className="text-brand hover:underline">Termos de uso</Link> e
                      a <Link href="/privacidade" target="_blank" className="text-brand hover:underline">Política de privacidade</Link>.
                      Tenho 13 anos ou mais e, se for menor de 18, tenho autorização dos meus responsáveis.
                    </span>
                  </label>
                )}

                {erro && <p className="text-red-500 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2.5">{erro}</p>}
                {mensagem && <p className="text-green-600 dark:text-green-400 text-sm bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-2.5">{mensagem}</p>}

                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="group w-full botao-brand disabled:opacity-50 text-white font-semibold py-3.5 rounded-xl transition-all mt-1 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Aguarde...</>
                  ) : (
                    <>{isLogin ? 'Entrar' : 'Criar conta'} <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" /></>
                  )}
                </button>
              </div>

              <p className="text-center text-text-muted text-sm mt-8">
                {isLogin ? 'Não tem conta? ' : 'Já tem conta? '}
                <button
                  onClick={() => { setIsLogin(!isLogin); setErro(''); setMensagem('') }}
                  className="text-brand hover:underline font-semibold cursor-pointer"
                >
                  {isLogin ? 'Criar conta grátis' : 'Entrar'}
                </button>
              </p>
            </>
          )}

          <p className="text-center text-text-faint text-[11px] mt-12">
            <Link href="/privacidade" className="hover:text-text transition-colors">Privacidade e segurança</Link>
            <span className="mx-2">·</span>
            <Link href="/termos" className="hover:text-text transition-colors">Termos de uso</Link>
          </p>
        </motion.div>
      </div>

      {/* ══════════ Painel de arte (lg+) ══════════ */}
      <div className="hidden lg:block flex-1 p-4">
        <motion.div
          className="relative h-full min-h-[calc(100dvh-2rem)] rounded-[2rem] overflow-hidden"
          initial={{ opacity: 0, transform: 'scale(0.985)' }}
          animate={{ opacity: 1, transform: 'scale(1)' }}
          transition={{ duration: 0.9, delay: 0.15, ease: EASE }}
        >
          {/* arte gerada */}
          <Image
            src="/login-art.webp"
            alt=""
            fill
            priority
            sizes="50vw"
            className="object-cover"
          />
          {/* véu para legibilidade */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/25" />

          {/* logo marca d'água */}
          <div className="absolute top-7 left-7 flex items-center gap-2">
            <Image src="/TeraEdu-logo-orange.webp" alt="" width={22} height={22} />
            <span className="text-white/90 font-semibold text-sm tracking-tight">TeraEdu</span>
          </div>

          {/* chips de vidro flutuantes (loop em CSS — ver .flutuar em globals.css) */}
          <div
            className="flutuar absolute top-[18%] right-[10%] rounded-2xl border border-white/15 bg-white/10 backdrop-blur-xl px-4 py-3 flex items-center gap-2.5 shadow-2xl"
            style={flutuar({ y: -10, dur: 5.5 })}
          >
            <div className="w-8 h-8 bg-brand rounded-xl flex items-center justify-center"><MessageCircle size={14} className="text-white" /></div>
            <div>
              <p className="text-white text-xs font-semibold leading-tight">IA Tutora</p>
              <p className="text-white/60 text-[10px]">Dúvidas em segundos</p>
            </div>
          </div>

          <div
            className="flutuar absolute top-[38%] left-[8%] rounded-2xl border border-white/15 bg-white/10 backdrop-blur-xl px-4 py-3 flex items-center gap-2.5 shadow-2xl"
            style={flutuar({ y: 9, dur: 6.5, delay: 0.8 })}
          >
            <div className="w-8 h-8 bg-white/15 rounded-xl flex items-center justify-center"><Flame size={14} className="text-brand" /></div>
            <div>
              <p className="text-white text-xs font-semibold leading-tight">7 dias seguidos</p>
              <p className="text-white/60 text-[10px]">Sequência de estudos</p>
            </div>
          </div>

          <div
            className="flutuar absolute bottom-[30%] right-[14%] rounded-2xl border border-white/15 bg-white/10 backdrop-blur-xl px-4 py-3 flex items-center gap-2.5 shadow-2xl"
            style={flutuar({ y: -8, dur: 4.8, delay: 1.6 })}
          >
            <div className="w-8 h-8 bg-white/15 rounded-xl flex items-center justify-center"><Trophy size={14} className="text-brand" /></div>
            <div>
              <p className="text-white text-xs font-semibold leading-tight">+80 pts no ENEM</p>
              <p className="text-white/60 text-[10px]">Média dos alunos</p>
            </div>
          </div>

          {/* citação inferior */}
          <div className="absolute bottom-0 left-0 right-0 p-9">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles size={13} className="text-brand" />
              <span className="text-white/60 text-[11px] tracking-widest uppercase">IA para o ENEM e vestibulares</span>
            </div>
            <p className="text-white text-2xl xl:text-3xl font-black tracking-tight leading-tight max-w-md mb-5">
              Estude mais inteligente,<br />
              <span className="text-brand">não mais difícil.</span>
            </p>
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {['A', 'M', 'E', 'D'].map((l, i) => (
                  <div key={i} className="w-7 h-7 rounded-full bg-brand/90 border-2 border-black/40 flex items-center justify-center text-white text-[10px] font-bold">{l}</div>
                ))}
              </div>
              <p className="text-white/60 text-xs">Milhares de estudantes já estudam com o TeraEdu</p>
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  )
}
