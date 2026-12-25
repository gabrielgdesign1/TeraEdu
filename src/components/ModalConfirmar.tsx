'use client'

import { useEffect, type ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'

/** Confirmação para ações que não devem acontecer com um clique só (excluir conta, sair do plano pago). */
export function ModalConfirmar({ titulo, children, cancelar, confirmar, ocupado = false, erro, onCancelar, onConfirmar }: {
  titulo: string
  children: ReactNode
  cancelar: string
  confirmar: string
  ocupado?: boolean
  erro?: string
  onCancelar: () => void
  onConfirmar: () => void
}) {
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.preventDefault()   // não fecha também o <dialog> que estiver por baixo
      if (!ocupado) onCancelar()
    }
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [ocupado, onCancelar])

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div role="dialog" aria-modal="true" aria-label={titulo} className="bg-bg-card border border-border rounded-2xl p-8 max-w-sm w-full">
        <div className="w-11 h-11 bg-red-500/10 rounded-2xl flex items-center justify-center mb-4">
          <AlertTriangle size={20} className="text-red-500" />
        </div>
        <h3 className="text-text font-bold text-lg mb-2">{titulo}</h3>
        <p className="text-text-muted text-sm mb-6">{children}</p>
        {erro && <p role="alert" className="text-red-500 text-sm mb-4">{erro}</p>}
        <div className="flex gap-3">
          <button
            autoFocus
            onClick={onCancelar}
            disabled={ocupado}
            className="flex-1 border border-border text-text-muted hover:text-text py-2.5 rounded-xl text-sm transition-colors"
          >
            {cancelar}
          </button>
          <button
            onClick={onConfirmar}
            disabled={ocupado}
            className="flex-1 bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white py-2.5 rounded-xl text-sm font-medium transition-colors"
          >
            {ocupado ? 'Aguarde...' : confirmar}
          </button>
        </div>
      </div>
    </div>
  )
}
