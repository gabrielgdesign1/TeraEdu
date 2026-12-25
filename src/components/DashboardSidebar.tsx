'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useTheme } from 'next-themes'
import { motion } from 'framer-motion'
import {
  Home, FileQuestion, Layers, FileText, MessageCircle,
  BarChart3, Calendar, GraduationCap, Settings, Sun, Moon, Sparkles, LucideIcon,
  Menu, X, Crown, LogOut, ChevronUp,
} from 'lucide-react'
import { useProfile } from '@/hooks/useProfile'
import { createClient } from '@/lib/supabase'
import { ConfiguracoesModal } from '@/components/ConfiguracoesModal'

/* Itens de acesso rápido na barra inferior mobile (os mais usados no dia a dia) */
const MOBILE_QUICK_ITEMS = [
  { href: '/dashboard',            icon: Home,             label: 'Início'     },
  { href: '/dashboard/questoes',   icon: FileQuestion,    label: 'Questões'   },
  { href: '/dashboard/flashcards', icon: Layers,          label: 'Flashcards' },
  { href: '/dashboard/plano',      icon: Calendar,        label: 'Plano'      },
]

/* ── Dimensões (o ícone fica sempre centralizado no estado recolhido) ── */
const COLLAPSED = 68           // largura recolhida da sidebar
const EXPANDED  = 224          // largura expandida
const ICON_SLOT = COLLAPSED - 16 // = 52px — largura do slot do ícone (nav tem px-2 → 8+8)

const NAV_ITEMS = [
  { href: '/dashboard',              icon: Home,             label: 'Início'       },
  { href: '/dashboard/questoes',     icon: FileQuestion,    label: 'Questões'     },
  { href: '/dashboard/flashcards',   icon: Layers,          label: 'Flashcards'   },
  { href: '/dashboard/resumos',      icon: FileText,        label: 'Resumos'      },
  { href: '/dashboard/tutora',       icon: MessageCircle,   label: 'IA Tutora'    },
  { href: '/dashboard/vestibulares', icon: GraduationCap,   label: 'Vestibulares' },
]

const PROGRESS_ITEMS = [
  { href: '/dashboard/desempenho', icon: BarChart3, label: 'Desempenho'     },
  { href: '/dashboard/plano',      icon: Calendar,  label: 'Plano de Estudo' },
]

/* Label do item — sempre montado, fade coordenado com a largura:
   ao expandir, espera a largura crescer (delay); ao recolher, some primeiro. */
function SideLabel({ expanded, className = '', children }: {
  expanded: boolean; className?: string; children: React.ReactNode
}) {
  return (
    <span
      className={`motion-safe-ui relative z-10 whitespace-nowrap pr-3 will-change-[opacity] ${className}`}
      style={{
        opacity: expanded ? 1 : 0,
        transition: `opacity 180ms ease ${expanded ? '90ms' : '0ms'}`,
      }}
      aria-hidden={!expanded}
    >
      {children}
    </span>
  )
}

function IconSlot({ children, width = ICON_SLOT }: { children: React.ReactNode; width?: number }) {
  return (
    <span
      className="relative z-10 flex items-center justify-center flex-shrink-0"
      style={{ width }}
    >
      {children}
    </span>
  )
}

function NavItem({
  href, icon: Icon, label, active, expanded,
}: {
  href: string; icon: LucideIcon; label: string; active: boolean; expanded: boolean
}) {
  return (
    <Link
      href={href}
      title={label}
      className={`relative flex items-center h-11 rounded-xl transition-colors duration-150 overflow-hidden ${
        active ? 'text-brand' : 'text-text-muted hover:text-text'
      }`}
    >
      {active && (
        <motion.div
          layoutId="sidebar-active"
          className="absolute inset-0 rounded-xl bg-gradient-to-r from-brand/15 to-brand/5 shadow-[inset_0_1px_0_rgba(249,115,22,0.15),0_4px_14px_-6px_rgba(249,115,22,0.35)]"
          transition={{ type: 'spring', stiffness: 400, damping: 35 }}
        >
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 bg-brand rounded-r-full" />
        </motion.div>
      )}
      <IconSlot><Icon size={17} /></IconSlot>
      <SideLabel expanded={expanded} className="text-sm font-medium">{label}</SideLabel>
    </Link>
  )
}

const ITEM_MENU_CONTA = 'w-full flex items-center gap-3 h-10 px-3 rounded-lg text-sm font-medium text-text hover:bg-bg-hover transition-colors'

export function DashboardSidebar() {
  const [comMouse, setComMouse] = useState(false)
  const [menuConta, setMenuConta] = useState(false)
  const [configAberta, setConfigAberta] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [menuAberto, setMenuAberto] = useState(false)
  const pathname = usePathname()
  const { theme, resolvedTheme, setTheme } = useTheme()
  const { profile, loading, salvarProfile } = useProfile()
  const router = useRouter()
  const expanded = comMouse || menuConta   // não recolhe com o menu da conta aberto

  useEffect(() => setMounted(true), [])
  useEffect(() => { setMenuAberto(false); setMenuConta(false) }, [pathname])
  // /dashboard/configuracoes (link antigo) redireciona para cá com este parâmetro
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has('configuracoes')) return
    setConfigAberta(true)
    window.history.replaceState(null, '', window.location.pathname)
  }, [])
  useEffect(() => {
    if (!menuConta) return
    const aoTeclar = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuConta(false) }
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [menuConta])
  useEffect(() => {
    document.body.style.overflow = menuAberto || configAberta ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuAberto, configAberta])

  const isDark = mounted && resolvedTheme === 'dark'

  const isActive = (href: string) =>
    href === '/dashboard' ? pathname === '/dashboard' : (pathname === href || pathname.startsWith(href + '/'))

  function abrirConfiguracoes() {
    setMenuConta(false)
    setMenuAberto(false)
    setConfigAberta(true)
  }

  async function sair() {
    await createClient().auth.signOut()
    router.push('/login')
  }

  const primeiroNome = profile?.nome?.split(' ')[0] ?? null

  return (
    <>
    {/* ══════════ Desktop: sidebar lateral ══════════ */}
    <aside
      className="motion-safe-ui hidden md:flex fixed left-3 top-3 bottom-3 z-50 flex-col overflow-hidden"
      style={{
        width: expanded ? EXPANDED : COLLAPSED,
        transition: 'width 300ms cubic-bezier(0.4, 0, 0.2, 1)',
      }}
      onMouseEnter={() => setComMouse(true)}
      onMouseLeave={() => setComMouse(false)}
    >
      {/* ── Fundo ──
          Sem backdrop-filter de propósito (aqui e nas barras do mobile): com o fundo já
          ~90% opaco o blur quase não aparece, mas por ser fixo ele era refeito pela GPU a
          cada quadro de scroll do conteúdo — e a cada quadro da animação de largura. */}
      <div
        className="absolute inset-0 rounded-2xl border border-border/50"
        style={isDark ? {
          background: 'rgba(26,29,39,0.96)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.28), 0 1px 0 rgba(255,255,255,0.04) inset',
        } : {
          background: 'rgba(255,255,255,0.97)',
          boxShadow: '0 4px 24px rgba(0,0,0,0.10), 0 1px 0 rgba(255,255,255,0.8) inset',
        }}
      />

      {/* ── Content ── */}
      <div className="relative z-10 flex flex-col h-full">

        {/* Logo — logo no mesmo eixo central dos ícones (34px) */}
        <div className="flex items-center h-[68px] flex-shrink-0 overflow-hidden border-b border-border/30">
          <IconSlot width={ICON_SLOT + 8}>
            <Image src="/TeraEdu-logo-orange.webp" alt="TeraEdu" width={26} height={26} className="flex-shrink-0" />
          </IconSlot>
          <SideLabel expanded={expanded} className="text-text font-bold tracking-tight text-base">
            TeraEdu
          </SideLabel>
        </div>

        {/* Nav items */}
        <nav className="flex flex-col gap-0.5 px-2 py-3 flex-1 overflow-hidden">
          {NAV_ITEMS.map(item => (
            <NavItem key={item.href} {...item} active={isActive(item.href)} expanded={expanded} />
          ))}

          {/* Divider */}
          <div className="my-2 mx-3 h-px bg-border/40" />

          {/* Label "Progresso" — altura reservada sempre (só a opacidade muda) */}
          <p
            className="motion-safe-ui h-4 px-3 pb-1 text-[9px] uppercase tracking-widest text-text-faint font-semibold whitespace-nowrap overflow-hidden"
            style={{ opacity: expanded ? 1 : 0, transition: `opacity 180ms ease ${expanded ? '90ms' : '0ms'}` }}
          >
            Progresso
          </p>

          {PROGRESS_ITEMS.map(item => (
            <NavItem key={item.href} {...item} active={isActive(item.href)} expanded={expanded} />
          ))}
        </nav>

        {/* Bottom */}
        <div className="px-2 pb-3 border-t border-border/30 pt-2 flex flex-col gap-0.5 flex-shrink-0">

          {/* Fazer upgrade */}
          <Link
            href="/dashboard/planos"
            title="Fazer upgrade"
            className={`relative flex items-center h-11 rounded-xl transition-colors overflow-hidden w-full ${
              isActive('/dashboard/planos') ? 'text-brand' : 'text-brand/90 hover:bg-bg-hover'
            }`}
          >
            <IconSlot><Sparkles size={17} /></IconSlot>
            <SideLabel expanded={expanded} className="text-sm font-medium">Fazer upgrade</SideLabel>
          </Link>

          {/* User — abre o menu da conta */}
          <button
            onClick={() => setMenuConta(true)}
            aria-expanded={menuConta}
            aria-label="Abrir menu da conta"
            className={`relative flex items-center h-12 rounded-xl hover:bg-bg-hover transition-colors overflow-hidden w-full text-left ${menuConta ? 'bg-bg-hover' : ''}`}
          >
            <IconSlot>
              <span className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold overflow-hidden bg-brand">
                {profile?.avatar_url ? (
                  <Image src={profile.avatar_url} alt="" width={32} height={32} className="w-full h-full object-cover" />
                ) : (
                  primeiroNome?.[0]?.toUpperCase() ?? '?'
                )}
              </span>
            </IconSlot>
            <span
              className="motion-safe-ui relative z-10 flex-1 min-w-0 flex items-center justify-between pr-3 will-change-[opacity]"
              style={{ opacity: expanded ? 1 : 0, transition: `opacity 180ms ease ${expanded ? '90ms' : '0ms'}` }}
              aria-hidden={!expanded}
            >
              <span className="min-w-0 block">
                <span className="text-text text-sm font-semibold truncate block">{profile?.nome ?? '...'}</span>
                {profile?.universidade && (
                  <span className="text-text-faint text-[10px] truncate block">{profile.universidade}</span>
                )}
              </span>
              <ChevronUp size={14} className={`text-text-faint flex-shrink-0 ml-2 transition-transform duration-200 ${menuConta ? 'rotate-180' : ''}`} />
            </span>
          </button>
        </div>
      </div>
    </aside>

    {/* Menu da conta — fora do <aside>, que corta o que passa da borda */}
    {menuConta && (
      <div className="hidden md:block">
        <div className="fixed inset-0 z-[55]" onClick={() => setMenuConta(false)} />
        <div className="fixed left-5 bottom-[84px] z-[56] w-52 p-1.5 rounded-xl bg-bg-card border border-border shadow-[0_12px_40px_rgba(0,0,0,0.3)] transition-[opacity,translate] duration-150 starting:opacity-0 starting:translate-y-2">
          <button autoFocus onClick={abrirConfiguracoes} className={ITEM_MENU_CONTA}>
            <Settings size={16} /> Configurações
          </button>
          <Link href="/dashboard/planos" onClick={() => setMenuConta(false)} className={ITEM_MENU_CONTA}>
            <Crown size={16} /> Preços
          </Link>
          <button onClick={() => setTheme(isDark ? 'light' : 'dark')} className={ITEM_MENU_CONTA}>
            {isDark ? <Sun size={16} /> : <Moon size={16} />} {isDark ? 'Modo claro' : 'Modo escuro'}
          </button>
          <div className="my-1.5 h-px bg-border" />
          <button onClick={sair} className={ITEM_MENU_CONTA}>
            <LogOut size={16} /> Sair da conta
          </button>
        </div>
      </div>
    )}

    {configAberta && (
      <ConfiguracoesModal
        profile={profile}
        loading={loading}
        salvarProfile={salvarProfile}
        onFechar={() => setConfigAberta(false)}
      />
    )}

    {/* ══════════ Mobile: barra inferior + menu completo ══════════ */}
    <nav
      className="md:hidden fixed left-3 right-3 z-50 flex items-stretch justify-around gap-1 p-1.5 rounded-[28px] border border-border/60 shadow-[0_8px_30px_rgba(0,0,0,0.18)]"
      style={{
        bottom: 'calc(env(safe-area-inset-bottom) + 12px)',
        background: isDark ? 'rgba(26,29,39,0.97)' : 'rgba(255,255,255,0.97)',
      }}
    >
      {MOBILE_QUICK_ITEMS.map(item => {
        const active = isActive(item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex-1 flex flex-col items-center justify-center gap-0.5 h-14 rounded-[22px] transition-colors ${
              active ? 'text-brand bg-bg-hover' : 'text-text-muted'
            }`}
          >
            <item.icon size={20} />
            <span className="text-[10px] font-medium">{item.label}</span>
          </Link>
        )
      })}
      <button
        onClick={() => setMenuAberto(true)}
        className="flex-1 flex flex-col items-center justify-center gap-0.5 h-14 rounded-[22px] text-text-muted transition-colors"
      >
        <Menu size={20} />
        <span className="text-[10px] font-medium">Mais</span>
      </button>
    </nav>

    {/* Backdrop do menu completo */}
    <div
      onClick={() => setMenuAberto(false)}
      className={`motion-safe-ui md:hidden fixed inset-0 z-[60] bg-black/50 transition-opacity duration-300 ${
        menuAberto ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    />

    {/* Drawer com o menu completo (mesmos itens da sidebar desktop) */}
    <div
      className="motion-safe-ui md:hidden fixed left-0 right-0 bottom-0 z-[70] rounded-t-3xl overflow-hidden transition-transform duration-300 ease-out"
      style={{ transform: menuAberto ? 'translateY(0)' : 'translateY(100%)' }}
      aria-hidden={!menuAberto}
    >
      <div className="relative flex flex-col" style={{ maxHeight: '85vh' }}>
        <div
          className="absolute inset-0"
          style={{ background: isDark ? 'rgba(26,29,39,0.98)' : 'rgba(255,255,255,0.98)' }}
        />
        <div className="relative z-10 flex flex-col overflow-y-auto" style={{ maxHeight: '85vh', paddingBottom: 'env(safe-area-inset-bottom)' }}>
          <div className="flex items-center justify-between px-5 py-4 border-b border-border/30 flex-shrink-0">
            <span className="text-text font-bold text-base">Menu</span>
            <button
              onClick={() => setMenuAberto(false)}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-bg-hover text-text-muted"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex flex-col gap-0.5 px-3 py-3">
            {NAV_ITEMS.map(item => (
              <MobileMenuItem key={item.href} {...item} active={isActive(item.href)} />
            ))}

            <div className="my-2 mx-3 h-px bg-border/40" />
            <p className="px-3 pb-1 text-[10px] uppercase tracking-widest text-text-faint font-semibold">Progresso</p>

            {PROGRESS_ITEMS.map(item => (
              <MobileMenuItem key={item.href} {...item} active={isActive(item.href)} />
            ))}

            <div className="my-2 mx-3 h-px bg-border/40" />

            <Link
              href="/dashboard/planos"
              className={`flex items-center gap-3 h-12 px-3 rounded-xl ${
                isActive('/dashboard/planos') ? 'text-brand' : 'text-brand/90 hover:bg-bg-hover'
              }`}
            >
              <Sparkles size={18} />
              <span className="text-sm font-medium">Fazer upgrade</span>
            </Link>

            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="flex items-center gap-3 h-12 px-3 rounded-xl text-text-muted hover:bg-bg-hover"
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
              <span className="text-sm font-medium">{isDark ? 'Modo claro' : 'Modo escuro'}</span>
            </button>

            <button onClick={abrirConfiguracoes} className="text-left flex items-center gap-3 h-14 px-3 rounded-xl hover:bg-bg-hover">
              <span className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold overflow-hidden bg-brand flex-shrink-0">
                {profile?.avatar_url ? (
                  <Image src={profile.avatar_url} alt="" width={36} height={36} className="w-full h-full object-cover" />
                ) : (
                  primeiroNome?.[0]?.toUpperCase() ?? '?'
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="text-text text-sm font-semibold truncate block">{profile?.nome ?? '...'}</span>
                {profile?.universidade && (
                  <span className="text-text-faint text-[11px] truncate block">{profile.universidade}</span>
                )}
              </span>
              <Settings size={14} className="text-text-faint flex-shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

function MobileMenuItem({
  href, icon: Icon, label, active,
}: {
  href: string; icon: LucideIcon; label: string; active: boolean
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 h-12 px-3 rounded-xl transition-colors ${
        active ? 'text-brand bg-brand/10' : 'text-text-muted hover:bg-bg-hover'
      }`}
    >
      <Icon size={18} />
      <span className="text-sm font-medium">{label}</span>
    </Link>
  )
}
