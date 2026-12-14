import Image from 'next/image'
import Link from 'next/link'
import { ATUALIZADO_EM, EMAIL_CONTATO } from '@/lib/legal'

const DOCS = [
  { href: '/termos', nome: 'Termos de uso' },
  { href: '/privacidade', nome: 'Política de privacidade' },
  { href: '/cookies', nome: 'Política de cookies' },
]

export function PaginaLegal({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <main className="min-h-dvh bg-bg text-text">
      <header className="border-b border-border">
        <div className="max-w-3xl mx-auto px-5 py-5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <Image src="/TeraEdu-logo-orange.webp" alt="TeraEdu" width={26} height={26} />
            <span className="font-bold tracking-tight">TeraEdu</span>
          </Link>
          <Link href="/login" className="text-sm text-text-muted hover:text-text transition-colors">Entrar</Link>
        </div>
      </header>

      <article className="mx-auto px-5 py-12 prose prose-sm sm:prose-base dark:prose-invert prose-headings:text-text prose-headings:tracking-tight prose-p:text-text-muted prose-li:text-text-muted prose-strong:text-text prose-a:text-brand">
        <h1 className="!mb-2">{titulo}</h1>
        <p className="!mt-0 text-sm">Última atualização: {ATUALIZADO_EM}</p>
        {children}
      </article>

      <footer className="border-t border-border">
        <div className="max-w-3xl mx-auto px-5 py-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-text-muted">
          {DOCS.map(d => (
            <Link key={d.href} href={d.href} className="hover:text-text transition-colors">{d.nome}</Link>
          ))}
          <a href={`mailto:${EMAIL_CONTATO}`} className="hover:text-text transition-colors">Contato</a>
        </div>
      </footer>
    </main>
  )
}
