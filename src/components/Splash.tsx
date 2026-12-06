'use client'

import { useEffect, useState } from 'react'
import { BarrasCarga } from '@/components/Cargando'
import { ESCUDO_ESTATICO, NOMBRE_EQUIPO } from '@/lib/marca'

export default function Splash() {
  const [fase, setFase] = useState<'visible' | 'saliendo' | 'oculto'>('visible')

  useEffect(() => {
    let hecho = false
    let salida: ReturnType<typeof setTimeout> | undefined

    const ocultar = () => {
      if (hecho) return
      hecho = true
      setFase('saliendo')
      salida = setTimeout(() => setFase('oculto'), 500)
    }

    const minimo = setTimeout(() => {
      if (document.readyState === 'complete') ocultar()
      else window.addEventListener('load', ocultar, { once: true })
    }, 700)
    const seguridad = setTimeout(ocultar, 4000)

    return () => {
      clearTimeout(minimo)
      clearTimeout(seguridad)
      if (salida) clearTimeout(salida)
      window.removeEventListener('load', ocultar)
    }
  }, [])

  if (fase === 'oculto') return null

  return (
    <div
      aria-hidden
      className={`splash fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-azul-950 transition-opacity duration-500 ${
        fase === 'saliendo' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {ESCUDO_ESTATICO && (
        <img
          src={ESCUDO_ESTATICO}
          alt=""
          className="latido h-28 w-28 object-contain"
        />
      )}
      <p className="text-xl font-bold uppercase tracking-[0.3em] text-oro">
        {NOMBRE_EQUIPO}
      </p>
      <BarrasCarga />
    </div>
  )
}