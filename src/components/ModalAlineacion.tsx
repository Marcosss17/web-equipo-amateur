'use client'

import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

export default function ModalAlineacion({
  resumen,
  children,
}: {
  resumen: React.ReactNode
  children: React.ReactNode
}) {
  const [montado, setMontado] = useState(false)
  const [visible, setVisible] = useState(false)

  const abrir = () => {
    setMontado(true)
    requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)))
  }

  const cerrar = useCallback(() => {
    setVisible(false)
    window.setTimeout(() => setMontado(false), 300)
  }, [])

  useEffect(() => {
    if (!montado) return
    const previo = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cerrar()
    }
    window.addEventListener('keydown', tecla)
    return () => {
      document.body.style.overflow = previo
      window.removeEventListener('keydown', tecla)
    }
  }, [montado, cerrar])

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        onClick={abrir}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            abrir()
          }
        }}
        className="block cursor-pointer"
      >
        {resumen}
        <div className="mt-3 text-center text-xs uppercase tracking-[0.2em] text-oro md:mt-4 md:text-sm lg:landscape:mt-3 lg:landscape:text-xs">
          Ver alineación y notas ▾
        </div>
      </div>

      {montado &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            {/* Fondo desenfocado */}
            <div
              className="absolute inset-0 bg-azul-950/85 backdrop-blur-sm transition-opacity duration-300"
              style={{ opacity: visible ? 1 : 0 }}
              onClick={cerrar}
            />

            {/* Ventana con el contenido */}
            <div
              className="relative z-10 max-h-[90vh] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-2xl border border-azul-700 bg-azul-950 p-4 shadow-2xl transition duration-300 sm:p-6"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? 'none' : 'translateY(24px) scale(0.96)',
              }}
            >
              {children}
            </div>

            <button
              type="button"
              onClick={cerrar}
              aria-label="Cerrar"
              className="fixed right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-oro/60 bg-azul-950/80 text-oro transition hover:bg-azul-800"
            >
              ✕
            </button>
          </div>,
          document.body
        )}
    </>
  )
}