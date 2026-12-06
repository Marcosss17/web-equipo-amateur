'use client'

import { useState } from 'react'
import FotoJugador from '@/components/FotoJugador'

export type DatosJugador = {
  id: number
  nombre: string
  dorsal: number | null
  posicion: string
  foto_url: string | null
  foto_zoom: number | string | null
  foto_pos: string | null
  foto_ajuste: 'cover' | 'contain' | null
  partidos: number
  goles: number
  asistencias: number
  amarillas: number
  rojas: number
  mvps: number
  porterias: number
  notaMedia: number | null
}

type Fila = {
  etiqueta: string
  a: number | null
  b: number | null
  decimales: number
  comparar: boolean 
}

function porPartido(valor: number, partidos: number) {
  return partidos > 0 ? valor / partidos : 0
}

function formato(valor: number | null, decimales: number) {
  return valor === null ? '–' : valor.toFixed(decimales)
}

function construirFilas(a: DatosJugador, b: DatosJugador): Fila[] {
  const filas: Fila[] = [
    { etiqueta: 'Partidos jugados', a: a.partidos, b: b.partidos, decimales: 0, comparar: true },
    { etiqueta: 'Goles', a: a.goles, b: b.goles, decimales: 0, comparar: true },
    {
      etiqueta: 'Goles por partido',
      a: porPartido(a.goles, a.partidos),
      b: porPartido(b.goles, b.partidos),
      decimales: 2,
      comparar: true,
    },
    { etiqueta: 'Asistencias', a: a.asistencias, b: b.asistencias, decimales: 0, comparar: true },
    {
      etiqueta: 'Asistencias por partido',
      a: porPartido(a.asistencias, a.partidos),
      b: porPartido(b.asistencias, b.partidos),
      decimales: 2,
      comparar: true,
    },
    { etiqueta: 'MVPs', a: a.mvps, b: b.mvps, decimales: 0, comparar: true },
  ]

  if (a.posicion === 'Portero' || b.posicion === 'Portero') {
    filas.push({
      etiqueta: 'Porterías a cero',
      a: a.porterias,
      b: b.porterias,
      decimales: 0,
      comparar: true,
    })
  }

  filas.push(
    { etiqueta: 'Nota media', a: a.notaMedia, b: b.notaMedia, decimales: 1, comparar: true },
    { etiqueta: 'Tarjetas amarillas', a: a.amarillas, b: b.amarillas, decimales: 0, comparar: false },
    { etiqueta: 'Tarjetas rojas', a: a.rojas, b: b.rojas, decimales: 0, comparar: false }
  )

  return filas
}

function FilaComparacion({ f }: { f: Fila }) {
  const a = f.a ?? 0
  const b = f.b ?? 0
  const max = Math.max(a, b)
  const pa = max > 0 ? (a / max) * 100 : 0
  const pb = max > 0 ? (b / max) * 100 : 0

  const hay = f.comparar && f.a !== null && f.b !== null && a !== b
  const ganaA = hay && a > b
  const ganaB = hay && b > a

  return (
    <div className="py-3">
      <div className="mb-1.5 text-center text-xs uppercase tracking-[0.2em] text-azul-300">
        {f.etiqueta}
      </div>
      <div className="grid grid-cols-2 items-center gap-3">
        {/* Jugador A: valor fuera, barra que crece hacia la izquierda */}
        <div className="flex items-center gap-2">
          <span className={`w-12 text-left text-lg font-bold ${ganaA ? 'text-oro' : ''}`}>
            {formato(f.a, f.decimales)}
          </span>
          <div className="flex h-2 flex-1 justify-end rounded-full bg-azul-800">
            <div
              className={`h-2 rounded-full ${ganaA ? 'bg-oro' : 'bg-azul-300/60'}`}
              style={{ width: `${pa}%` }}
            />
          </div>
        </div>

        {/* Jugador B: barra que crece hacia la derecha, valor fuera */}
        <div className="flex items-center gap-2">
          <div className="flex h-2 flex-1 justify-start rounded-full bg-azul-800">
            <div
              className={`h-2 rounded-full ${ganaB ? 'bg-oro' : 'bg-azul-300/60'}`}
              style={{ width: `${pb}%` }}
            />
          </div>
          <span className={`w-12 text-right text-lg font-bold ${ganaB ? 'text-oro' : ''}`}>
            {formato(f.b, f.decimales)}
          </span>
        </div>
      </div>
    </div>
  )
}

function Cabecera({ j }: { j: DatosJugador }) {
  return (
    <div className="flex flex-col items-center text-center">
      <FotoJugador j={j} tamano="h-24 w-24 sm:h-32 sm:w-32" />
      <span className="mt-2 text-sm font-semibold sm:text-base">{j.nombre}</span>
      <span className="text-xs text-azul-300">
        {j.posicion}
        {j.dorsal !== null ? ` · ${j.dorsal}` : ''}
      </span>
    </div>
  )
}

export default function Comparador({ jugadores }: { jugadores: DatosJugador[] }) {
  const [sel, setSel] = useState<number[]>([])

  const alternar = (id: number) =>
    setSel((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length < 2
          ? [...prev, id]
          : [prev[1], id]
    )

  const A = jugadores.find((j) => j.id === sel[0])
  const B = jugadores.find((j) => j.id === sel[1])

  if (jugadores.length < 2) {
    return <p className="text-azul-300">Hacen falta al menos dos jugadores para comparar.</p>
  }

  return (
    <div>
      {A && B ? (
        <section
          key={`${A.id}-${B.id}`}
          className="fade-up mb-8 rounded-xl border border-azul-700 bg-azul-900 p-5 sm:p-6"
        >
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <Cabecera j={A} />
            <span className="text-2xl font-bold text-oro">VS</span>
            <Cabecera j={B} />
          </div>

          <div className="mt-4 divide-y divide-azul-800">
            {construirFilas(A, B).map((f) => (
              <FilaComparacion key={f.etiqueta} f={f} />
            ))}
          </div>

          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => setSel([])}
              className="rounded-lg border border-oro/60 px-4 py-2 text-xs uppercase tracking-[0.2em] text-oro transition hover:bg-azul-800"
            >
              Limpiar selección
            </button>
          </div>
        </section>
      ) : (
        <p className="mb-8 rounded-xl border border-dashed border-azul-700 p-5 text-center text-azul-300">
          Elige dos jugadores ({sel.length}/2) para comparar sus estadísticas.
        </p>
      )}

      <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-oro">
        Jugadores
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {jugadores.map((j) => {
          const pos = sel.indexOf(j.id)
          const activo = pos !== -1
          return (
            <button
              key={j.id}
              type="button"
              onClick={() => alternar(j.id)}
              aria-pressed={activo}
              className={`flex items-center gap-3 rounded-xl border bg-azul-900 p-2 text-left transition ${
                activo
                  ? 'border-oro shadow-[0_0_30px_-10px_var(--color-oro)]'
                  : 'border-azul-700 hover:border-oro'
              }`}
            >
              <FotoJugador j={j} tamano="h-14 w-14 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{j.nombre}</span>
                <span className="block text-xs text-azul-300">{j.posicion}</span>
              </span>
              {activo && (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-oro text-xs font-bold text-azul-950">
                  {pos + 1}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}