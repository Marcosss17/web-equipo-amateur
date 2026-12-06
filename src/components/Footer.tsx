import { Suspense } from 'react'
import Link from 'next/link'
import { miEquipo, temporadaActual } from '@/lib/consultas'
import Escudo from '@/components/Escudo'
import RedesSociales from '@/components/RedesSociales'

const ANIO = 2026

async function Marca() {
  const [mio, temporada] = await Promise.all([miEquipo(), temporadaActual()])
  return (
    <div className="flex items-center gap-3">
      <Escudo
        url={mio?.escudo_url ?? null}
        nombre={mio?.nombre ?? 'Equipo'}
        className="h-12 w-12"
      />
      <div>
        <div className="font-bold uppercase tracking-wider text-oro">
          {mio?.nombre ?? 'Nombre del Equipo'}
        </div>
        {temporada && (
          <div className="text-xs text-azul-300">Temporada {temporada.nombre}</div>
        )}
      </div>
    </div>
  )
}

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-oro/50 bg-azul-950">
      <div className="flex flex-col gap-8 px-4 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
        <Suspense fallback={<div className="h-12" />}>
          <Marca />
        </Suspense>
        <RedesSociales />
      </div>

      <div className="flex flex-col items-center justify-between gap-2 border-t border-azul-800 px-4 py-4 text-xs text-azul-300 sm:flex-row sm:px-8">
        <span>© {ANIO} Pomperos FC</span>
        <Link href="/legal" className="transition hover:text-oro">
          Aviso legal y privacidad
        </Link>
      </div>
    </footer>
  )
}