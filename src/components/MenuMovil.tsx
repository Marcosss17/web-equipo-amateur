'use client'

import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

type Enlace = { href: string; texto: string }

export default function MenuMovil({ enlaces }: { enlaces: Enlace[] }) {
  const [montado, setMontado] = useState(false)
  const [visible, setVisible] = useState(false)
  const pathname = usePathname()

  const abrir = () => {
    setMontado(true)
    requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)))
  }

  const cerrar = useCallback(() => {
    setVisible(false)
    window.setTimeout(() => setMontado(false), 300)
  }, [])

  // Mientras está abierto: sin scroll de fondo
  useEffect(() => {
    if (!montado) return
    const previo = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cerrar()
    }
        const alCambiarTamano = () => {
      if (window.matchMedia('(min-width: 1024px) and (orientation: landscape)').matches) {
        cerrar()
      }
    }
    window.addEventListener('keydown', tecla)
    window.addEventListener('resize', alCambiarTamano)
    return () => {
      document.body.style.overflow = previo
      window.removeEventListener('keydown', tecla)
      window.removeEventListener('resize', alCambiarTamano)
    }
  }, [montado, cerrar])

  return (
    <>
      <button
        type="button"
        onClick={abrir}
        aria-label="Abrir menú"
        aria-haspopup="dialog"
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-azul-700 text-oro transition hover:border-oro lg:landscape:hidden"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden
        >
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>

      {montado &&
        createPortal(
          <div
            className="fixed inset-0 z-[80] lg:landscape:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menú"
          >
            {/* Fondo desenfocado */}
            <div
              className="absolute inset-0 bg-azul-950/80 backdrop-blur-sm transition-opacity duration-300"
              style={{ opacity: visible ? 1 : 0 }}
              onClick={cerrar}
            />

            {/* Panel que entra por la derecha */}
            <nav
              className="absolute right-0 top-0 flex h-full w-[78%] max-w-xs flex-col border-l border-azul-700 bg-azul-950 p-6 shadow-2xl transition-transform duration-300 ease-out"
              style={{ transform: visible ? 'none' : 'translateX(100%)' }}
            >
              <div className="mb-8 flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.3em] text-oro">Menú</span>
                <button
                  type="button"
                  onClick={cerrar}
                  aria-label="Cerrar menú"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-oro/60 text-oro transition hover:bg-azul-800"
                >
                  ✕
                </button>
              </div>

              <ul className="space-y-1">
                {enlaces.map((e) => {
                  const activo = pathname === e.href || pathname.startsWith(`${e.href}/`)
                  return (
                    <li key={e.href}>
                      <Link
                        href={e.href}
                        onClick={cerrar}
                        className={`block rounded-lg px-3 py-3 text-lg transition ${
                          activo
                            ? 'bg-azul-800 text-oro'
                            : 'text-azul-300 hover:bg-azul-900 hover:text-oro'
                        }`}
                      >
                        {e.texto}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </nav>
          </div>,
          document.body
        )}
    </>
  )
}