import { Suspense } from 'react'
import { supabase } from '@/lib/supabase'
import { temporadaActual, uno } from '@/lib/consultas'
import { retraso } from '@/lib/animacion'
import Titulo from '@/components/Titulo'
import FotoJugador, { type JugadorFoto } from '@/components/FotoJugador'
import Link from 'next/link'
import Cargando from '@/components/Cargando'
import { textoError } from '@/lib/errores'

type Registro = {
  goles: number
  asistencias: number
  amarillas: number
  mvp: boolean
  porteria_cero: boolean
  jugadores: JugadorFoto | JugadorFoto[] | null
}

type Totales = {
  jugador: JugadorFoto
  goles: number
  asistencias: number
  amarillas: number
  mvps: number
  porterias: number
}

type Puesto = { jugador: JugadorFoto; valor: number }

// Altura del escalón y estilo según el lugar
const ALTURAS = ['h-32 lg:h-40', 'h-24 lg:h-32', 'h-16 lg:h-24']
const ESCALON = [
  'border-oro bg-oro',
  'border-oro/60 bg-azul-800',
  'border-azul-700 bg-azul-800',
]
const NUMERO = ['text-azul-950', 'text-oro', 'text-azul-300']

function Podio({
  titulo,
  puestos,
  indice,
}: {
  titulo: string
  puestos: Puesto[]
  indice: number
}) {
  const podio = puestos.slice(0, 3)
  const resto = puestos.slice(3)
  const max = puestos[0]?.valor ?? 1

  // Orden visual: segundo, primero, tercero
  const orden = [1, 0, 2]
    .map((lugar) => ({ lugar, puesto: podio[lugar] }))
    .filter((x) => x.puesto)

  return (
    <section
      className="fade-up rounded-xl border border-azul-700 bg-azul-900 p-5 sm:p-6"
      style={retraso(indice, 0.1)}
    >
      <h2 className="mb-6 text-sm font-semibold uppercase tracking-[0.2em] text-oro">
        {titulo}
      </h2>

      {puestos.length === 0 ? (
        <p className="text-sm text-azul-300">Aún no hay datos.</p>
      ) : (
        <>
          <div className="mx-auto flex w-full max-w-5xl items-end justify-center gap-3 sm:gap-10 lg:gap-16">
            {orden.map(({ lugar, puesto }) => (
              <div
                key={puesto.jugador.id}
                className="flex min-w-0 flex-1 flex-col items-center sm:max-w-[14rem]"
              >
                <FotoJugador
                  j={puesto.jugador}
                  tamano={
                    lugar === 0
                    ? 'h-24 w-24 sm:h-32 sm:w-32 lg:h-36 lg:w-36'
                    : 'h-20 w-20 sm:h-28 sm:w-28 lg:h-32 lg:w-32'
                  }
                />
                <span className="mt-2 w-full truncate text-center text-xs font-medium sm:text-sm">
                  {puesto.jugador.nombre}
                </span>
                <span className="text-xl font-bold text-oro">{puesto.valor}</span>

                <div className={`relative mt-2 w-full ${ALTURAS[lugar]}`}>
                  <div
                    className={`subir absolute inset-0 rounded-t-lg border ${ESCALON[lugar]}`}
                    style={{ '--delay': `${0.3 + lugar * 0.15}s` } as React.CSSProperties}
                  />
                  <span
                    className={`relative flex h-full items-start justify-center pt-2 text-3xl font-bold ${NUMERO[lugar]}`}
                  >
                    {lugar + 1}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {resto.length > 0 && (
            <details className="group mt-6 border-t border-azul-700 pt-4">
              <summary className="flex cursor-pointer list-none items-center justify-center gap-2 text-xs uppercase tracking-[0.2em] text-oro [&::-webkit-details-marker]:hidden">
                Ver el resto de jugadores ({resto.length})
                <span className="inline-block transition group-open:rotate-180">▾</span>
              </summary>

              <ol className="mt-4 space-y-3">
                {resto.map((r, i) => (
                  <li key={r.jugador.id} className="flex items-center gap-3">
                    <span className="w-6 text-center text-sm font-bold text-azul-300">
                      {i + 4}
                    </span>
                    <FotoJugador j={r.jugador} tamano="h-10 w-10 shrink-0" />
                    <span className="w-28 shrink-0 truncate text-sm font-medium sm:w-48">
                      {r.jugador.nombre}
                    </span>
                    <div className="h-1.5 flex-1 rounded-full bg-azul-800">
                      <div
                        className="crecer h-1.5 rounded-full bg-oro"
                        style={{ width: `${(r.valor / max) * 100}%` }}
                      />
                    </div>
                    <span className="w-8 text-right font-bold text-oro">{r.valor}</span>
                  </li>
                ))}
              </ol>
            </details>
          )}
        </>
      )}
    </section>
  )
}

async function Panel() {
  const temporada = await temporadaActual()
  if (!temporada) {
    return <p className="text-azul-300">Falta marcar la temporada actual.</p>
  }

  const { data, error } = await supabase
    .from('estadisticas')
    .select(
      'goles, asistencias, amarillas, mvp, porteria_cero, jugadores(id, nombre, dorsal, foto_url, foto_zoom, foto_pos, foto_ajuste), partidos!inner(temporada_id)'
    )
    .eq('partidos.temporada_id', temporada.id)

  if (error) return <p className="text-oro">{textoError(error.message)}</p>

  const registros = (data ?? []) as unknown as Registro[]
  const porJugador = new Map<number, Totales>()

  for (const r of registros) {
    const j = uno(r.jugadores)
    if (!j) continue
    const t = porJugador.get(j.id) ?? {
      jugador: j,
      goles: 0,
      asistencias: 0,
      amarillas: 0,
      mvps: 0,
      porterias: 0,
    }
    t.goles += r.goles
    t.asistencias += r.asistencias
    t.amarillas += r.amarillas
    t.mvps += r.mvp ? 1 : 0
    t.porterias += r.porteria_cero ? 1 : 0
    porJugador.set(j.id, t)
  }

  const lista = Array.from(porJugador.values())

  // Todos los jugadores con al menos 1, de mayor a menor
  const ranking = (campo: 'goles' | 'asistencias' | 'mvps' | 'amarillas'): Puesto[] =>
    lista
      .filter((t) => t[campo] > 0)
      .sort(
        (a, b) =>
          b[campo] - a[campo] || a.jugador.nombre.localeCompare(b.jugador.nombre, 'es')
      )
      .map((t) => ({ jugador: t.jugador, valor: t[campo] }))


    return (
    <div className="space-y-4">
      <Podio indice={0} titulo="Goleadores" puestos={ranking('goles')} />
      <Podio indice={1} titulo="Asistentes" puestos={ranking('asistencias')} />
      <Podio indice={2} titulo="MVPs" puestos={ranking('mvps')} />
      <Podio indice={3} titulo="Tarjetas Amarillas" puestos={ranking('amarillas')} />
    </div>
  )
}

export default function Estadisticas() {
  return (
    <main>
      <Titulo etiqueta="Temporada actual">Estadísticas</Titulo>
      <div className="mb-6">
        <Link
          href="/estadisticas/comparar"
          className="inline-block rounded-lg bg-oro px-5 py-2.5 font-medium text-azul-950 transition hover:bg-oro-claro"
        >
          Comparar jugadores →
        </Link>
      </div>
      <Suspense fallback={<Cargando />}>
        <Panel />
      </Suspense>
    </main>
  )
}