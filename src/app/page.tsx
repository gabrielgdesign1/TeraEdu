'use client'

import Link from "next/link"
import Image from "next/image"
import { useTheme } from "next-themes"
import { useEffect, useRef, useState } from "react"
import {
  motion, useScroll, useSpring, useTransform,
  useMotionValue, useMotionTemplate,
} from "framer-motion"
import {
  Sun, Moon, MessageCircle, FileQuestion, Layers,
  FileText, BarChart3, Calendar, Check, ArrowRight,
  Trophy, LayoutDashboard, GraduationCap, Flame,
} from "lucide-react"
import { flutuar } from "@/lib/flutuar"
import { EMAIL_CONTATO } from "@/lib/legal"

/* ═══════════════════════════ helpers ═══════════════════════════ */

const EASE = [0.22, 1, 0.36, 1] as const

/* Entradas animam `transform` (string) em vez de `y`/`x`/`scale`: assim o framer-motion
   usa WAAPI e a animação roda no compositor. Com `y`, ela roda em JS a cada quadro. */
const inView = (delay = 0) => ({
  initial: { opacity: 0, transform: 'translateY(28px)' },
  whileInView: { opacity: 1, transform: 'translateY(0px)' },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.65, delay, ease: EASE },
})

/* Título com reveal por linha (máscara) */
function LineReveal({ lines, delay = 0, className = '' }: {
  lines: { text: string; className?: string }[]
  delay?: number
  className?: string
}) {
  return (
    <span className={className}>
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
          <motion.span
            className={`block ${l.className ?? ''}`}
            initial={{ transform: 'translateY(110%) rotate(2deg)' }}
            whileInView={{ transform: 'translateY(0%) rotate(0deg)' }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.85, delay: delay + i * 0.09, ease: EASE }}
          >
            {l.text}
          </motion.span>
        </span>
      ))}
    </span>
  )
}

/* Botão magnético — atrai levemente na direção do cursor */
function Magnetic({ children, strength = 0.3 }: { children: React.ReactNode; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useSpring(useMotionValue(0), { stiffness: 200, damping: 18 })
  const y = useSpring(useMotionValue(0), { stiffness: 200, damping: 18 })

  return (
    <motion.div
      ref={ref}
      className="inline-block"
      style={{ x, y }}
      onMouseMove={(e) => {
        const r = ref.current!.getBoundingClientRect()
        x.set((e.clientX - r.left - r.width / 2) * strength)
        y.set((e.clientY - r.top - r.height / 2) * strength)
      }}
      onMouseLeave={() => { x.set(0); y.set(0) }}
    >
      {children}
    </motion.div>
  )
}

/* Card com tilt 3D + glow radial que segue o cursor */
function TiltCard({ children, className = '', tilt = 7, glow = true }: {
  children: React.ReactNode; className?: string; tilt?: number; glow?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const rx = useSpring(useMotionValue(0), { stiffness: 180, damping: 20 })
  const ry = useSpring(useMotionValue(0), { stiffness: 180, damping: 20 })
  const gx = useMotionValue(50)
  const gy = useMotionValue(50)
  const glowBg = useMotionTemplate`radial-gradient(420px circle at ${gx}% ${gy}%, var(--brand-glow, rgba(249,115,22,0.10)), transparent 65%)`

  return (
    <div style={{ perspective: 900 }} className={className}>
      <motion.div
        ref={ref}
        className="relative h-full w-full"
        style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
        onMouseMove={(e) => {
          const r = ref.current!.getBoundingClientRect()
          const px = (e.clientX - r.left) / r.width
          const py = (e.clientY - r.top) / r.height
          ry.set((px - 0.5) * tilt * 2)
          rx.set((0.5 - py) * tilt * 2)
          gx.set(px * 100)
          gy.set(py * 100)
        }}
        onMouseLeave={() => { rx.set(0); ry.set(0) }}
      >
        {glow && (
          <motion.div
            className="pointer-events-none absolute -inset-px rounded-[inherit] z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [.group:hover_&]:opacity-100"
            style={{ background: glowBg, borderRadius: 'inherit' }}
          />
        )}
        {children}
      </motion.div>
    </div>
  )
}

/* ═══════════════════════════ dados ═══════════════════════════ */

/* recuo de cada passo do "Como funciona": um degrau para a direita por passo (só no desktop) */
const DEGRAUS = ['lg:ml-0', 'lg:ml-[15%]', 'lg:ml-[30%]', 'lg:ml-[45%]']

const NAV_LINKS = [
  { name: 'Funcionalidades', url: '#features' },
  { name: 'Como funciona',   url: '#como-funciona' },
  { name: 'Depoimentos',     url: '#depoimentos' },
]

const DEPOIMENTOS = [
  { nome: "Sarah Costa",   papel: "Aprovada em Medicina",   texto: "O TeraEdu mudou minha forma de estudar. A IA tutora me salvou em Química Orgânica, explicava de um jeito que eu finalmente entendia.", tag: "Medicina" },
  { nome: "Miguel Chen",   papel: "Aprovado em Engenharia", texto: "Os flashcards automáticos são incríveis. Nunca conseguia manter consistência na revisão, mas com repetição espaçada ficou fácil.", tag: "Engenharia" },
  { nome: "Emília Alves",  papel: "Aprovada em Direito",    texto: "O banco de questões é enorme e bem organizado. Fiz mais de 500 questões de Português e minha nota no ENEM subiu 80 pontos.", tag: "Direito" },
  { nome: "David Rocha",   papel: "Aprovado em Computação", texto: "Os resumos gerados pela IA economizaram semanas de estudo. O plano de estudos me manteve consistente até a prova.", tag: "Computação" },
  { nome: "Jéssica Nunes", papel: "Aprovada em Psicologia", texto: "O plano de estudos personalizado me ajudou a organizar minha rotina caótica entre escola, cursinho e vida pessoal.", tag: "Psicologia" },
]

/* ═══════════════════ mini-UI (eco do app interno) ═══════════════════ */

function GlassPanel({ children, className = '', style }: {
  children?: React.ReactNode; className?: string; style?: React.CSSProperties
}) {
  return (
    <div
      // sem backdrop-blur: dentro da cena 3D que inclina ele era refeito a cada quadro
      className={`card-bevel rounded-2xl border border-border/60 ${className}`}
      style={style}
    >
      {children}
    </div>
  )
}

/* Vitrine do hero: o painel do app, largo, apoiado num horizonte laranja, com chips
   flutuando em volta. Entra uma vez e fica parado (nada segue o mouse). */
function HeroVitrine() {
  return (
    <div className="relative mx-auto w-full max-w-[1000px]" style={{ perspective: 1800 }}>
      {/* horizonte: borda de um "planeta" com a luz nascendo atrás (sombras estáticas, globals.css) */}
      <div aria-hidden className="horizonte absolute left-1/2 top-[12%] -translate-x-1/2 w-[2400px] h-[2400px] rounded-full pointer-events-none" />

      <motion.div
        className="relative z-10 rounded-3xl shadow-[0_40px_120px_-30px_rgba(249,115,22,0.45)]"
        style={{ transformOrigin: '50% 0%' }}
        initial={{ opacity: 0, transform: 'translateY(80px) rotateX(24deg) scale(0.94)' }}
        animate={{ opacity: 1, transform: 'translateY(0px) rotateX(10deg) scale(1)' }}
        transition={{ duration: 1.2, delay: 0.5, ease: EASE }}
      >
        <GlassPanel className="relative p-0 overflow-hidden !rounded-3xl">
          <div className="flex">
            {/* sidebar — eco da sidebar do app */}
            <div className="hidden sm:flex w-16 border-r border-border/50 py-5 flex-col items-center gap-1.5 bg-bg/40">
              <Image src="/TeraEdu-logo-orange.webp" alt="" width={22} height={22} className="mb-4" />
              {[LayoutDashboard, FileQuestion, Layers, FileText, MessageCircle, GraduationCap].map((Icon, i) => (
                <div key={i} className={`w-10 h-10 rounded-xl flex items-center justify-center ${i === 0 ? 'bg-brand/15 text-brand' : 'text-text-faint'}`}>
                  <Icon size={16} />
                </div>
              ))}
            </div>

            <div className="flex-1 min-w-0 p-5 sm:p-7 text-left">
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <p className="text-text-faint text-xs mb-0.5">Boa noite</p>
                  <p className="text-text font-bold text-xl leading-tight">Ana</p>
                </div>
                <div className="hidden sm:flex gap-1.5">
                  {['Questões', 'Flashcards', 'Resumos'].map((t, i) => (
                    <span key={t} className={`text-[11px] font-medium px-3 py-1.5 rounded-full ${i === 0 ? 'bg-brand text-white' : 'bg-bg-hover text-text-muted'}`}>{t}</span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 sm:gap-3 mb-4">
                {[
                  { r: 'Questões resolvidas', v: '128', d: '+12 essa semana' },
                  { r: 'Sequência atual',     v: '7',   d: 'Continue assim!', fogo: true },
                  { r: 'Flashcards revisados', v: '64', d: '18 para hoje' },
                ].map(c => (
                  <div key={c.r} className="rounded-2xl border border-border/60 p-3 sm:p-4">
                    <p className="text-text-faint text-[10px] sm:text-[11px] mb-1.5 leading-tight">{c.r}</p>
                    <p className="text-text font-bold text-xl sm:text-2xl leading-none flex items-center gap-1">
                      {c.v}{c.fogo && <Flame size={15} className="text-brand" />}
                    </p>
                    <p className="text-brand text-[10px] sm:text-[11px] mt-1.5 font-medium">{c.d}</p>
                  </div>
                ))}
              </div>

              <div className="grid md:grid-cols-[1.35fr_1fr] gap-3">
                <div className="rounded-2xl border border-border/60 p-4 sm:p-5">
                  <p className="text-text text-xs font-semibold mb-4">Desempenho por matéria</p>
                  {[
                    { m: 'Matemática', p: 72 },
                    { m: 'Química',    p: 45 },
                    { m: 'História',   p: 88 },
                    { m: 'Biologia',   p: 63 },
                  ].map((b, i) => (
                    <div key={b.m} className="mb-3 last:mb-0">
                      <div className="flex justify-between mb-1.5">
                        <span className="text-text text-[11px] font-medium">{b.m}</span>
                        <span className="text-text-faint text-[11px]">{b.p}%</span>
                      </div>
                      <div className="h-1.5 bg-bg-hover rounded-full overflow-hidden">
                        {/* scaleX em vez de width: width refaz o layout a cada quadro */}
                        <motion.div
                          className="h-full bg-brand rounded-full origin-left"
                          initial={{ transform: 'scaleX(0)' }}
                          animate={{ transform: `scaleX(${b.p / 100})` }}
                          transition={{ duration: 1.2, delay: 1.1 + i * 0.12, ease: EASE }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="hidden md:block rounded-2xl border border-border/60 p-5">
                  <p className="text-text text-xs font-semibold mb-4">Plano de hoje</p>
                  {[
                    { t: '20 questões de Matemática', feito: true },
                    { t: 'Revisar flashcards de Biologia', feito: true },
                    { t: 'Resumo: Revolução Industrial', feito: false },
                  ].map(it => (
                    <div key={it.t} className="flex items-center gap-2.5 py-2 border-b border-border/50 last:border-0">
                      <span className={`w-4 h-4 rounded-md flex items-center justify-center flex-shrink-0 ${it.feito ? 'bg-brand text-white' : 'border border-border'}`}>
                        {it.feito && <Check size={10} strokeWidth={3} />}
                      </span>
                      <span className={`text-[11px] ${it.feito ? 'text-text-faint line-through' : 'text-text'}`}>{it.t}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </GlassPanel>
      </motion.div>

      {/* chips em arco em volta do painel (só no desktop) */}
      <div className="hidden lg:block absolute -right-20 top-14 w-60 z-20">
        <div className="flutuar" style={flutuar({ y: -10, dur: 5 })}>
          <GlassPanel className="p-3.5">
            <div className="flex items-center gap-2 mb-2.5">
              <div className="w-6 h-6 bg-brand rounded-lg flex items-center justify-center"><MessageCircle size={11} className="text-white" /></div>
              <span className="text-text text-[11px] font-semibold">IA Tutora</span>
              <span className="ml-auto w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            </div>
            <div className="bg-bg-hover rounded-xl rounded-tr-sm px-3 py-2 text-[10px] text-text mb-2 ml-6">Como resolvo função do 2° grau?</div>
            <div className="border border-border/60 rounded-xl rounded-tl-sm px-3 py-2 text-[10px] text-text-muted mr-6">
              Vamos por partes! Primeiro identifique os coeficientes a, b e c…
            </div>
          </GlassPanel>
        </div>
      </div>

      <div className="hidden lg:block absolute -left-36 top-[46%] w-52 z-20">
        <div className="flutuar" style={flutuar({ y: 9, r0: -3, r1: 1, dur: 6 })}>
          <GlassPanel className="p-4 text-center">
            <p className="text-text-faint text-[10px] mb-1.5">Flashcard de Biologia</p>
            <p className="text-text text-[12px] font-semibold leading-snug">O que é fotossíntese?</p>
            <p className="text-brand text-[10px] mt-2">Toque para revelar</p>
          </GlassPanel>
        </div>
      </div>

      <div className="hidden lg:block absolute -right-10 top-[58%] z-20">
        <div className="flutuar" style={flutuar({ y: -7, dur: 4.2, delay: 1 })}>
          <GlassPanel className="px-4 py-3 flex items-center gap-2">
            <Trophy size={14} className="text-brand" />
            <span className="text-text text-[11px] font-semibold whitespace-nowrap">+80 pts no ENEM</span>
          </GlassPanel>
        </div>
      </div>

      <div className="hidden lg:block absolute -left-28 -top-24 w-44 z-20 pointer-events-none">
        <div className="flutuar" style={flutuar({ y: -14, r0: -6, r1: 2, dur: 7 })}>
          <Image src="/render-capelo.webp" alt="" width={280} height={280} className="w-full drop-shadow-2xl" priority />
        </div>
      </div>
    </div>
  )
}


/* ═════════════════ mini-mocks das feature cards ═════════════════ */

function MockChat() {
  return (
    <div className="mt-auto space-y-2">
      <div className="bg-bg-hover rounded-xl rounded-tr-sm px-3 py-2 text-[11px] text-text w-fit ml-auto">Me explica mitose?</div>
      <div className="border border-border/60 rounded-xl rounded-tl-sm px-3 py-2 text-[11px] text-text-muted w-fit max-w-[85%]">
        Claro! Mitose é a divisão celular em que uma célula gera duas idênticas. Vamos ver as fases…
      </div>
      <div className="flex gap-1 pl-3 pt-0.5">
        {[0, 1, 2].map(i => (
          <span key={i} className="piscar w-1 h-1 bg-brand rounded-full" style={{ animationDelay: `${i * 0.2}s` }} />
        ))}
      </div>
    </div>
  )
}

function MockQuestao() {
  return (
    <div className="mt-auto space-y-1.5">
      {['A', 'B', 'C'].map((l) => (
        <div key={l} className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[10px] ${
          l === 'B' ? 'border-green-500/60 bg-green-500/10 text-text' : 'border-border/60 text-text-muted'
        }`}>
          <span className={`w-4 h-4 rounded-md flex items-center justify-center text-[8px] font-bold ${l === 'B' ? 'bg-green-500 text-white' : 'bg-bg-hover'}`}>{l}</span>
          {l === 'B' ? 'Alternativa correta ✓' : 'Alternativa'}
        </div>
      ))}
    </div>
  )
}

function MockFlashcard() {
  return (
    <div className="mt-auto" style={{ perspective: 500 }}>
      <div className="virar-card relative h-20 w-full" style={{ transformStyle: 'preserve-3d' }}>
        <div className="absolute inset-0 rounded-xl border border-border/60 bg-bg-hover/50 flex items-center justify-center text-[11px] font-semibold text-text px-3 text-center" style={{ backfaceVisibility: 'hidden' }}>
          Capital da Revolução Francesa?
        </div>
        <div className="absolute inset-0 rounded-xl border border-brand/40 bg-brand/10 flex items-center justify-center text-[11px] font-semibold text-brand" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
          Paris
        </div>
      </div>
    </div>
  )
}

function MockResumo() {
  return (
    <div className="mt-auto space-y-1.5">
      <div className="h-2 rounded bg-text/15 w-3/4" />
      <div className="h-2 rounded bg-text/10 w-full" />
      <div className="h-2 rounded bg-text/10 w-5/6" />
      <div className="h-2 rounded bg-brand/40 w-1/2" />
    </div>
  )
}

function MockChart() {
  const bars = [40, 65, 50, 85, 70, 95]
  return (
    <div className="mt-auto flex items-end gap-1.5 h-20">
      {bars.map((h, i) => (
        <motion.div
          key={i}
          className={`flex-1 rounded-t-md ${i === bars.length - 1 ? 'bg-brand' : 'bg-text/15'}`}
          initial={{ height: 0 }}
          whileInView={{ height: `${h}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.3 + i * 0.07, ease: EASE }}
        />
      ))}
    </div>
  )
}

function MockPlano() {
  const dias = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D']
  const mats = ['Mat', 'Fís', 'Quí', 'His', 'Bio', 'Red', '—']
  return (
    <div className="mt-auto grid grid-cols-7 gap-1.5 w-full max-w-sm">
      {dias.map((d, i) => (
        <div key={i} className={`rounded-lg border px-1 py-2 text-center ${i === 2 ? 'border-brand/50 bg-brand/10' : 'border-border/60'}`}>
          <p className="text-text-faint text-[8px]">{d}</p>
          <p className={`text-[9px] font-semibold ${i === 2 ? 'text-brand' : 'text-text-muted'}`}>{mats[i]}</p>
        </div>
      ))}
    </div>
  )
}

/* ═══════════════════════════ página ═══════════════════════════ */

export default function Home() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [activeNav, setActiveNav] = useState('')

  useEffect(() => setMounted(true), [])

  /* progresso global de scroll — direto, sem useSpring: o spring roda JS a cada quadro
     enquanto acomoda, e a barra já acompanha o scroll naturalmente */
  const { scrollYProgress } = useScroll()

  /* como funciona — trilho de progresso */
  const stepsRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress: stepsProgress } = useScroll({ target: stepsRef, offset: ['start 0.75', 'end 0.45'] })
  const pencilRotate = useTransform(stepsProgress, [0, 1], [-10, 12])
  const pencilY = useTransform(stepsProgress, [0, 1], [30, -30])

  return (
    <main className="min-h-screen bg-bg text-text overflow-x-hidden [--brand-glow:rgba(249,115,22,0.10)]">

      <style>{`
        @keyframes spin-slow { to { transform: translate(-50%,-50%) rotate(360deg) } }
        .hero-grid {
          background-image:
            linear-gradient(var(--border) 1px, transparent 1px),
            linear-gradient(90deg, var(--border) 1px, transparent 1px);
          background-size: 56px 56px;
          mask-image: radial-gradient(ellipse 90% 70% at 50% 30%, black 30%, transparent 75%);
          -webkit-mask-image: radial-gradient(ellipse 90% 70% at 50% 30%, black 30%, transparent 75%);
        }
      `}</style>

      {/* barra de progresso de leitura */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[2.5px] bg-brand z-[60] origin-left"
        style={{ scaleX: scrollYProgress }}
      />

      {/* ── NAVBAR — pill de vidro flutuante (eco da sidebar do app) ── */}
      <motion.nav
        className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[min(1080px,calc(100vw-24px))]"
        initial={{ transform: 'translateY(-70px)', opacity: 0 }}
        animate={{ transform: 'translateY(0px)', opacity: 1 }}
        transition={{ duration: 0.7, delay: 0.15, ease: EASE }}
      >
        {/* blur menor e fundo mais opaco: a navbar é fixa, então o blur é refeito a cada quadro de scroll */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-bg-card/85 backdrop-blur-md px-4 py-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.12)]">
          <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 pl-1">
            <Image src="/TeraEdu-logo-orange.webp" alt="TeraEdu" width={24} height={24} />
            <span className="font-bold tracking-tight text-sm">TeraEdu</span>
          </Link>

          {/* tubelight */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((item) => {
              const isActive = activeNav === item.name
              return (
                <a
                  key={item.name}
                  href={item.url}
                  onClick={() => setActiveNav(item.name)}
                  className="relative px-4 py-2 rounded-full text-[13px] font-medium transition-colors text-text-muted hover:text-text select-none"
                >
                  <span className="relative z-10">{item.name}</span>
                  {isActive && (
                    <motion.div
                      layoutId="tubelight"
                      className="absolute inset-0 rounded-full bg-brand/8 -z-0"
                      initial={false}
                      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                    >
                      <div className="absolute -top-[7px] left-1/2 -translate-x-1/2 w-7 h-[3px] bg-brand rounded-t-full">
                        <div className="absolute w-12 h-5 bg-brand/25 rounded-full blur-md -top-1.5 -left-2.5" />
                        <div className="absolute w-7 h-4 bg-brand/20 rounded-full blur-sm -top-1" />
                      </div>
                    </motion.div>
                  )}
                </a>
              )
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Alternar tema claro e escuro"
              className="w-9 h-9 rounded-xl hover:bg-bg-hover flex items-center justify-center text-text-muted hover:text-text transition-colors"
            >
              {mounted && theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            </button>
            <Link href="/login" className="text-text-muted hover:text-text text-[13px] transition-colors hidden sm:block px-2">Entrar</Link>
            <Magnetic strength={0.25}>
              <Link
                href="/login"
                className="botao-brand text-[13px] font-semibold px-5 py-2.5 rounded-xl inline-block"
              >
                Começar grátis
              </Link>
            </Magnetic>
          </div>
        </div>
      </motion.nav>

      {/* ══════════════════════════ HERO ══════════════════════════ */}
      {/* título e botões centralizados; embaixo, a vitrine do app sobre o horizonte laranja,
          cortada pela base da seção e sumindo num degradê */}
      <section className="relative overflow-hidden pt-36">
        <div className="hero-grid absolute inset-0 opacity-60 pointer-events-none" />

        <div className="relative z-20 max-w-6xl mx-auto px-6 text-center">
          <h1 className="text-[clamp(2.6rem,5.4vw,5.25rem)] font-black leading-[0.95] tracking-[-0.03em]">
            <LineReveal
              delay={0.3}
              lines={[
                { text: 'Estude mais inteligente,', className: 'text-text' },
                { text: 'não mais difícil.',        className: 'text-brand' },
              ]}
            />
          </h1>

          <motion.p
            className="text-text-muted text-lg leading-relaxed max-w-xl mx-auto mt-7"
            initial={{ opacity: 0, transform: 'translateY(24px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            transition={{ duration: 0.7, delay: 0.7, ease: EASE }}
          >
            O TeraEdu usa inteligência artificial para criar resumos, flashcards, explicar conteúdos e gerar questões personalizadas para o seu ritmo de estudo.
          </motion.p>

          <motion.div
            className="flex items-center justify-center gap-3 flex-wrap mt-9"
            initial={{ opacity: 0, transform: 'translateY(24px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            transition={{ duration: 0.7, delay: 0.8, ease: EASE }}
          >
            <Magnetic>
              <Link
                href="/login"
                className="botao-brand group inline-flex items-center gap-2 font-semibold px-8 py-4 rounded-2xl text-sm"
              >
                Criar conta grátis
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </Magnetic>
            <a
              href="#como-funciona"
              className="inline-flex items-center gap-2 font-semibold px-7 py-4 rounded-2xl text-sm text-text border border-border bg-bg-card/70 hover:border-brand/50 transition-colors"
            >
              Ver como funciona
            </a>
          </motion.div>

          <motion.p
            className="text-text-faint text-xs mt-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 1 }}
          >
            Grátis para começar · Sem cartão de crédito
          </motion.p>
        </div>

        <div className="relative mt-16 h-[300px] sm:h-[440px] lg:h-[540px] px-4 sm:px-6">
          <HeroVitrine />
        </div>

        {/* a vitrine some na página em vez de terminar num corte seco */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 z-30 bg-gradient-to-t from-bg via-bg/80 to-transparent pointer-events-none" />
      </section>

      {/* ══════════════════════ FEATURES — bento 3D ══════════════════════ */}
      <section id="features" className="py-28 px-6 lg:px-10 border-t border-border relative">
        <div className="max-w-7xl mx-auto">

          {/* o título é uma célula da própria grade, encaixado entre os cards (no celular, vem primeiro) */}
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4 [grid-auto-rows:minmax(240px,auto)]">
            {/* pr: o vão do átomo — o título quebra antes dele em vez de passar por baixo */}
            <div className="relative order-first md:order-none md:col-span-4 md:col-start-3 md:row-start-2 flex flex-col justify-center pr-24 md:pl-8 md:pr-[200px] lg:pr-[240px] py-6">
              <motion.div
                className="absolute -right-3 -top-16 md:right-0 md:top-1/2 md:-translate-y-1/2 z-[15] pointer-events-none w-[96px] md:w-[180px] lg:w-[220px]"
                initial={{ opacity: 0, transform: 'scale(0.7) rotate(-20deg)' }}
                whileInView={{ opacity: 1, transform: 'scale(1) rotate(0deg)' }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: EASE }}
              >
                <div className="brilho [--brilho:0.09] absolute -inset-[120px]" />
                <div className="flutuar" style={flutuar({ y: -12, r1: 4, dur: 8 })}>
                  <Image src="/render-atomo.webp" alt="" width={260} height={260} className="relative z-10 w-full drop-shadow-2xl" />
                </div>
              </motion.div>

              <h2 className="text-[clamp(2.2rem,4vw,4.2rem)] font-black leading-[0.9] tracking-tight relative z-[5]">
                <LineReveal lines={[
                  { text: 'Tudo que você',       className: 'text-text-muted font-extralight' },
                  { text: 'precisa para passar.', className: 'text-text' },
                ]} />
              </h2>
              <motion.p className="text-text-muted max-w-sm mt-5 text-sm leading-relaxed relative z-[5]" {...inView(0.24)}>
                Ferramentas com IA pensadas para o estudante brasileiro conquistar sua vaga.
              </motion.p>
            </div>

            {[
              { icon: MessageCircle, titulo: "IA Tutora",            span: "md:col-span-4", mock: <MockChat />,
                desc: "Tire dúvidas sobre qualquer conteúdo do ensino médio em tempo real, com explicações claras e exemplos práticos." },
              { icon: FileQuestion,  titulo: "Banco de Questões",    span: "md:col-span-2", mock: <MockQuestao />,
                desc: "Questões do ENEM, FUVEST, UNICAMP e outros vestibulares, organizadas por matéria e assunto." },
              { icon: Layers,        titulo: "Flashcards com IA",    span: "md:col-span-2 md:col-start-1 md:row-start-2", mock: <MockFlashcard />,
                desc: "A IA cria flashcards automaticamente a partir do conteúdo que você estuda, com revisão espaçada." },
              { icon: FileText,      titulo: "Resumos Automáticos",  span: "md:col-span-2", mock: <MockResumo />,
                desc: "Gere resumos completos de qualquer tema em segundos, ou envie seu material e deixe a IA resumir." },
              { icon: BarChart3,     titulo: "Painel de Desempenho", span: "md:col-span-2", mock: <MockChart />,
                desc: "Acompanhe seu progresso por matéria, veja pontos fracos e receba sugestões personalizadas." },
              { icon: Calendar,      titulo: "Plano de Estudos",     span: "md:col-span-2", mock: <MockPlano />,
                desc: "A IA monta um cronograma personalizado com base na sua prova, tempo disponível e pontos de reforço — e reagenda quando a vida acontece." },
            ].map((f, i) => (
              <motion.div
                key={f.titulo}
                className={`group ${f.span}`}
                initial={{ opacity: 0, transform: 'translateY(40px)' }}
                whileInView={{ opacity: 1, transform: 'translateY(0px)' }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.6, delay: (i % 3) * 0.08, ease: EASE }}
              >
                <TiltCard className="h-full" tilt={5}>
                  <div className="card-bevel relative h-full flex flex-col border border-border rounded-3xl p-7 overflow-hidden transition-colors duration-300 group-hover:border-brand/50">
                    <div className="mb-5">
                      <div className="w-11 h-11 bg-brand-soft rounded-2xl flex items-center justify-center group-hover:bg-brand/20 transition-colors" style={{ transform: 'translateZ(30px)' }}>
                        <f.icon size={18} className="text-brand" />
                      </div>
                    </div>
                    <h3 className="text-text font-bold text-lg mb-2" style={{ transform: 'translateZ(20px)' }}>{f.titulo}</h3>
                    <p className="text-text-muted text-sm leading-relaxed mb-6">{f.desc}</p>
                    {f.mock}
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════ COMO FUNCIONA ══════════════════════ */}
      <section id="como-funciona" className="py-28 px-6 lg:px-10 border-t border-border overflow-hidden">
        <div className="max-w-7xl mx-auto relative">

          {/* escada: cada passo desce um degrau para a direita, lápis no vão embaixo à esquerda */}
          <h2 className="text-[clamp(2.2rem,5vw,5.2rem)] font-black leading-[0.9] tracking-tight mb-16">
            <LineReveal lines={[
              { text: 'Simples,',            className: 'text-text-muted font-extralight' },
              { text: 'rápido e eficiente.', className: 'text-text' },
            ]} />
          </h2>

          <div ref={stepsRef} className="relative flex flex-col">
            {[
              { num: "01", titulo: "Crie sua conta grátis",            desc: "Cadastre-se em menos de 1 minuto. Sem cartão de crédito, sem burocracia." },
              { num: "02", titulo: "Escolha sua prova e matérias",     desc: "Diga para o TeraEdu qual é o seu objetivo — ENEM, FUVEST, UNICAMP — e quais matérias quer focar." },
              { num: "03", titulo: "A IA monta seu plano",             desc: "Com base na sua prova e disponibilidade, a IA cria um cronograma de estudos personalizado para você." },
              { num: "04", titulo: "Estude com as ferramentas certas", desc: "Use questões, flashcards, resumos e a tutora de IA para absorver o conteúdo de forma eficiente." },
            ].map((p, i) => (
              <motion.div
                key={i}
                className={`relative flex items-start gap-6 lg:gap-10 py-10 border-t border-border lg:max-w-[55%] group ${DEGRAUS[i]}`}
                initial={{ opacity: 0, transform: 'translateX(-32px)' }}
                whileInView={{ opacity: 1, transform: 'translateX(0px)' }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.6, delay: i * 0.08, ease: EASE }}
              >
                <span className="text-[4.5rem] lg:text-[8rem] font-black leading-none text-text-faint group-hover:text-brand/30 transition-colors duration-500 tabular-nums w-24 lg:w-40 flex-shrink-0">
                  {p.num}
                </span>
                <div className="pt-2 lg:pt-5">
                  <h3 className="text-text font-bold text-xl lg:text-3xl tracking-tight mb-3">{p.titulo}</h3>
                  <p className="text-text-muted text-sm lg:text-lg leading-relaxed">{p.desc}</p>
                </div>
              </motion.div>
            ))}

            {/* lápis 3D dirigido pelo scroll, no vão embaixo da escada */}
            <div className="hidden lg:block absolute left-[2%] bottom-0 w-[340px] pointer-events-none">
              <motion.div className="relative" style={{ rotate: pencilRotate, y: pencilY }}>
                <div className="brilho [--brilho:0.1] absolute -inset-[155px]" />
                <Image src="/render-lapis.webp" alt="" width={320} height={320} className="relative z-10 drop-shadow-2xl w-full" />
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════ DEPOIMENTOS ══════════════════════ */}
      <section id="depoimentos" className="py-28 px-6 lg:px-10 border-t border-border overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="mb-20 text-center">
            <h2 className="text-[clamp(2.2rem,5vw,5rem)] font-black leading-[0.9] tracking-tight">
              <LineReveal lines={[
                { text: 'O que os',      className: 'text-text-muted font-extralight' },
                { text: 'alunos dizem.', className: 'text-text' },
              ]} />
            </h2>
          </div>

          {/* leque de cards */}
          <div className="hidden md:flex justify-center items-center px-10" style={{ perspective: 1400 }}>
            {DEPOIMENTOS.map((d, i, arr) => {
              const centro  = (arr.length - 1) / 2
              const offset  = i - centro
              const rotate  = offset * 7
              const dy      = Math.abs(offset) * 20
              const scaleAt = 1 - Math.abs(offset) * 0.06
              const zBase   = 10 - Math.abs(offset)

              return (
                <motion.div
                  key={d.nome}
                  className="card-bevel relative w-64 flex-shrink-0 border border-border rounded-3xl p-6 cursor-default"
                  style={{ marginLeft: i === 0 ? 0 : -36, zIndex: zBase, transformOrigin: 'bottom center' }}
                  initial={{ opacity: 0, y: 60, rotate: 0 }}
                  whileInView={{ opacity: 1, y: dy, rotate }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.6, delay: i * 0.08, ease: EASE }}
                  whileHover={{
                    y: dy - 36, rotate: 0, scale: 1.08, zIndex: 50,
                    transition: { duration: 0.35, ease: EASE },
                  }}
                  animate={{ scale: scaleAt }}
                >
                  <motion.div
                    className="pointer-events-none absolute -inset-px rounded-3xl opacity-0"
                    style={{ background: 'radial-gradient(120% 120% at 50% 0%, rgba(249,115,22,0.25), transparent 60%)' }}
                    whileHover={{ opacity: 1 }}
                  />
                  <div className="relative z-10 flex items-center gap-2.5 mb-4">
                    <div className="w-8 h-8 rounded-full bg-brand/20 border border-brand/40 flex items-center justify-center text-brand font-bold text-xs flex-shrink-0">
                      {d.nome[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="text-text text-sm font-semibold leading-tight truncate">{d.nome}</p>
                      <p className="text-text-faint text-[11px] leading-tight truncate">{d.papel}</p>
                    </div>
                  </div>
                  <p className="relative z-10 text-text-muted text-[13px] leading-relaxed mb-5">{d.texto}</p>
                  <p className="relative z-10 text-brand text-xs font-semibold">{d.tag}</p>
                </motion.div>
              )
            })}
          </div>

          {/* mobile */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {DEPOIMENTOS.slice(0, 3).map((d, i) => (
              <motion.div
                key={d.nome}
                className="card-bevel border border-border rounded-3xl p-6 flex flex-col gap-5"
                initial={{ opacity: 0, transform: 'translateY(24px)' }}
                whileInView={{ opacity: 1, transform: 'translateY(0px)' }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
              >
                <p className="text-text text-sm leading-relaxed">&ldquo;{d.texto}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-brand rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {d.nome[0]}
                  </div>
                  <div>
                    <p className="text-text text-sm font-semibold">{d.nome}</p>
                    <p className="text-text-faint text-xs mt-0.5">{d.papel}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════ CTA FINAL ══════════════════════ */}
      <section className="py-28 px-6 lg:px-10 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <motion.div
            className="relative rounded-[2rem] overflow-hidden"
            initial={{ opacity: 0, transform: 'translateY(40px)' }}
            whileInView={{ opacity: 1, transform: 'translateY(0px)' }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            {/* borda cônica animada */}
            <div className="absolute inset-0 rounded-[2rem] overflow-hidden">
              <div
                className="absolute left-1/2 top-1/2 h-[250%] w-[250%] -translate-x-1/2 -translate-y-1/2"
                style={{
                  background: 'conic-gradient(rgba(249,115,22,0) 0deg, rgba(249,115,22,0.9) 40deg, rgba(249,115,22,0) 110deg)',
                  animation: 'spin-slow 7s linear infinite',
                }}
              />
            </div>

            <div className="card-bevel relative m-[1.5px] rounded-[calc(2rem-1.5px)] overflow-hidden p-10 sm:p-12 lg:p-24 text-center">
              <div className="absolute inset-0 bg-gradient-to-br from-brand/10 via-transparent to-transparent pointer-events-none" />
              <div className="brilho [--brilho:0.084] absolute -top-[328px] -right-[328px] w-[784px] h-[784px] pointer-events-none" />

              {/* capelo flutuando */}
              <div
                className="flutuar absolute -left-8 bottom-[-40px] w-52 opacity-90 pointer-events-none hidden lg:block"
                style={flutuar({ y: -16, r0: -8, r1: 0, dur: 7 })}
              >
                <Image src="/render-capelo.webp" alt="" width={280} height={280} className="w-full drop-shadow-2xl" />
              </div>
              {/* átomo flutuando */}
              <div
                className="flutuar absolute -right-6 top-[-30px] w-44 opacity-90 pointer-events-none hidden lg:block"
                style={flutuar({ y: 14, r0: 6, r1: -4, dur: 9 })}
              >
                <Image src="/render-atomo.webp" alt="" width={240} height={240} className="w-full drop-shadow-2xl" />
              </div>

              <div className="relative z-10">
                <h2 className="text-[clamp(2rem,5vw,5rem)] font-black leading-[0.9] tracking-tight mb-6">
                  <LineReveal lines={[
                    { text: 'Pronto para passar', className: 'text-text-muted font-extralight' },
                    { text: 'na sua prova?',      className: 'text-text' },
                  ]} />
                </h2>
                <motion.p className="text-text-muted text-lg max-w-lg mx-auto mb-12" {...inView(0.24)}>
                  Junte-se a milhares de estudantes que já estão usando o TeraEdu para estudar com inteligência.
                </motion.p>
                <motion.div {...inView(0.32)}>
                  <Magnetic>
                    <Link
                      href="/login"
                      className="botao-brand group inline-flex items-center gap-2 font-semibold px-4 sm:px-10 py-4 rounded-2xl text-sm sm:text-base whitespace-nowrap"
                    >
                      Criar conta grátis agora
                      <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                    </Link>
                  </Magnetic>
                </motion.div>
                <motion.div
                  className="flex items-center justify-center gap-6 mt-8 text-text-faint text-xs flex-wrap"
                  {...inView(0.4)}
                >
                  <span className="flex items-center gap-1.5"><Check size={11} /> Grátis para começar</span>
                  <span className="flex items-center gap-1.5"><Check size={11} /> Cancele quando quiser</span>
                  <span className="flex items-center gap-1.5"><Check size={11} /> Sem cartão de crédito</span>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════ FOOTER ══════════════════════ */}
      <footer className="py-10 px-6 lg:px-10 border-t border-border">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2.5">
            <Image src="/TeraEdu-logo-orange.webp" alt="TeraEdu" width={22} height={22} />
            <span className="font-semibold tracking-tight">TeraEdu</span>
          </div>
          <p className="text-text-faint text-xs">© 2026 TeraEdu · Todos os direitos reservados</p>
          <div className="flex gap-6">
            <Link href="/termos" className="text-text-muted hover:text-text text-xs transition-colors">Termos de uso</Link>
            <Link href="/privacidade" className="text-text-muted hover:text-text text-xs transition-colors">Privacidade</Link>
            <Link href="/cookies" className="text-text-muted hover:text-text text-xs transition-colors">Cookies</Link>
            <a href={`mailto:${EMAIL_CONTATO}`} className="text-text-muted hover:text-text text-xs transition-colors">Contato</a>
          </div>
        </div>
      </footer>
    </main>
  )
}
