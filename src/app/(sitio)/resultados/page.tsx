import { Suspense } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { temporadaActual, miEquipo, uno } from '@/lib/consultas'
import { retraso } from '@/lib/animacion'
import Titulo from '@/components/Titulo'
import Escudo from '@/components/Escudo'
import Cargando from '@/components/Cargando'
import ModalAlineacion from '@/components/ModalAlineacion'
import PartidoDetalle from '@/components/PartidoDetalle'

type Rel = { nombre: string; escudo_url: string | null }
type Campo = { nombre: string }
type Partido = {
  id: number
  jornada: number
  fecha: string | null
  hora: string | null
  formacion: string
  goles_local: number | null
  goles_visitante: number | null
  estado: string
  equipo_local_id: number
  equipo_visitante_id: number
  local: Rel | Rel[] | null
  visitante: Rel | Rel[] | null
  campos: Campo | Campo[] | null
}

const SELECT =
  'id, jornada, fecha, hora, formacion, goles_local, goles_visitante, estado, equipo_local_id, equipo_visitante_id, local:equipos!equipo_local_id(nombre, escudo_url), visitante:equipos!equipo_visitante_id(nombre, escudo_url), campos(nombre)'

function Flecha({ href, children }: { href?: number; children: React.ReactNode }) {
  const estilo =
    'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-lg transition md:h-11 md:w-11 md:text-xl lg:landscape:h-9 lg:landscape:w-9 lg:landscape:text-lg'
  if (href === undefined) {
    return (
      <span className={`${estilo} cursor-not-allowed border-azul-700 text-azul-700`}>
        {children}
      </span>
    )
  }
  return (
    <Link
      href={`/resultados?jornada=${href}`}
      className={`${estilo} border-azul-700 text-azul-300 hover:border-oro hover:text-oro`}
    >
      {children}
    </Link>
  )
}

async function Panel({
  searchParams,
}: {
  searchParams: Promise<{ jornada?: string }>
}) {
  const { jornada } = await searchParams
  const [temporada, mio] = await Promise.all([temporadaActual(), miEquipo()])

  if (!temporada) {
    return <p className="text-azul-300">Falta marcar la temporada actual.</p>
  }

  const { data, error } = await supabase
    .from('partidos')
    .select(SELECT)
    .eq('temporada_id', temporada.id)
    .order('jornada')
    .order('fecha', { ascending: true })
    .order('hora', { ascending: true })

  if (error) return <p className="text-oro">No se pudieron cargar los resultados.</p>

  const partidos = (data ?? []) as unknown as Partido[]
  if (partidos.length === 0) {
    return <p className="text-azul-300">Aún no hay partidos cargados.</p>
  }

  const jornadas = Array.from(new Set(partidos.map((p) => p.jornada))).sort((a, b) => a - b)
  const jugadas = new Set(partidos.filter((p) => p.estado === 'jugado').map((p) => p.jornada))
  const ultima = jugadas.size > 0 ? Math.max(...jugadas) : jornadas[0]

  const pedida = Number(jornada)
  const actual = jornadas.includes(pedida) ? pedida : ultima
  const idx = jornadas.indexOf(actual)
  const anterior = jornadas[idx - 1]
  const siguiente = jornadas[idx + 1]

  const delaJornada = partidos.filter((p) => p.jornada === actual)

  // Equipo que descansa
  const nombres = new Map<number, string>()
  for (const p of partidos) {
    const l = uno(p.local)
    const v = uno(p.visitante)
    if (l) nombres.set(p.equipo_local_id, l.nombre)
    if (v) nombres.set(p.equipo_visitante_id, v.nombre)
  }
  const juegan = new Set(delaJornada.flatMap((p) => [p.equipo_local_id, p.equipo_visitante_id]))
  const descansan = Array.from(nombres.entries())
    .filter(([id]) => !juegan.has(id))
    .map(([, nombre]) => nombre)

    const chip = (activo: boolean, jugada: boolean) =>
    `flex h-9 min-w-9 items-center justify-center rounded-full border px-3 text-sm transition md:h-11 md:min-w-11 md:px-4 md:text-base lg:landscape:h-9 lg:landscape:min-w-9 lg:landscape:px-3 lg:landscape:text-sm ${
      activo
        ? 'border-oro bg-oro font-bold text-azul-950'
        : jugada
          ? 'border-azul-700 text-azul-300 hover:border-oro hover:text-oro'
          : 'border-azul-800 text-azul-300/40 hover:border-oro hover:text-oro'
    }`

  return (
    <div>
      <div className="mb-8 flex items-center gap-2">
        <Flecha href={anterior}>‹</Flecha>
        <div className="min-w-0 flex-1 overflow-x-auto">
          <div className="flex w-max gap-2 py-1">
            {jornadas.map((n) => (
              <Link
                key={n}
                href={`/resultados?jornada=${n}`}
                className={chip(n === actual, jugadas.has(n))}
              >
                {n}
              </Link>
            ))}
          </div>
        </div>
        <Flecha href={siguiente}>›</Flecha>
      </div>

      <h2 className="mb-1 text-2xl font-bold uppercase tracking-tight md:text-3xl lg:landscape:text-2xl">
        Jornada {actual}
      </h2>
      <p className="mb-6 text-xs uppercase tracking-[0.2em] text-azul-300 md:text-sm lg:landscape:text-xs">
        {jugadas.size > 0 && actual === ultima
          ? 'Última jornada jugada'
          : jugadas.has(actual)
            ? 'Jornada jugada'
            : 'Aún sin jugar'}
      </p>

      <ul className="space-y-3 md:space-y-4 lg:landscape:space-y-3">
        {delaJornada.map((p, i) => {
          const l = uno(p.local)
          const v = uno(p.visitante)
          const campo = uno(p.campos)
          const jugado =
            p.estado === 'jugado' && p.goles_local !== null && p.goles_visitante !== null
          const mioLocal = p.equipo_local_id === mio?.id
          const mioVisitante = p.equipo_visitante_id === mio?.id
          const esMio = mioLocal || mioVisitante

          const fecha = p.fecha
            ? new Date(p.fecha + 'T00:00:00').toLocaleDateString('es-ES', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
              })
            : 'Fecha por confirmar'
          const hora = p.hora ? p.hora.slice(0, 5) : null

          const contenido = (
            <>
              <div className="mb-3 break-words text-center text-[10px] uppercase leading-relaxed tracking-[0.1em] text-azul-300 sm:text-xs sm:tracking-[0.2em] md:mb-4 md:text-sm lg:landscape:mb-3 lg:landscape:text-xs">
                {fecha}
                {hora && jugado ? ` · ${hora}` : ''}
                {campo ? ` · ${campo.nombre}` : ''}
              </div>

              <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-3 md:gap-4 lg:landscape:gap-3">
                {/* Local: escudo arriba y nombre debajo; en fila solo en ordenador en horizontal */}
                <div
                  className={`flex min-w-0 flex-col-reverse items-center gap-1 text-center font-medium md:gap-2 lg:landscape:flex-row lg:landscape:justify-end lg:landscape:gap-2 lg:landscape:text-right ${
                    mioLocal ? 'text-oro' : ''
                  }`}
                >
                  <span className="min-w-0 break-words text-sm leading-tight md:text-xl lg:landscape:text-base">
                    {l?.nombre}
                  </span>
                  <Escudo
                    url={l?.escudo_url ?? null}
                    nombre={l?.nombre ?? '?'}
                    className="h-10 w-10 md:h-16 md:w-16 lg:landscape:h-8 lg:landscape:w-8"
                  />
                </div>

                <div className="min-w-[3.5rem] text-center md:min-w-[6rem] lg:landscape:min-w-[4.5rem]">
                  {jugado ? (
                    <span className="text-2xl font-bold md:text-5xl lg:landscape:text-2xl">
                      {p.goles_local} - {p.goles_visitante}
                    </span>
                  ) : (
                    <span className="text-sm text-azul-300 md:text-xl lg:landscape:text-sm">
                      {hora ?? 'vs'}
                    </span>
                  )}
                </div>

                {/* Visitante */}
                <div
                  className={`flex min-w-0 flex-col items-center gap-1 text-center font-medium md:gap-2 lg:landscape:flex-row lg:landscape:gap-2 lg:landscape:text-left ${
                    mioVisitante ? 'text-oro' : ''
                  }`}
                >
                  <Escudo
                    url={v?.escudo_url ?? null}
                    nombre={v?.nombre ?? '?'}
                    className="h-10 w-10 md:h-16 md:w-16 lg:landscape:h-8 lg:landscape:w-8"
                  />
                  <span className="min-w-0 break-words text-sm leading-tight md:text-xl lg:landscape:text-base">
                    {v?.nombre}
                  </span>
                </div>
              </div>
            </>
          )

          return (
            <li
              key={p.id}
              className="fade-up rounded-xl border border-azul-700 bg-azul-900 p-4 transition hover:border-oro"
              style={retraso(i, 0.06)}
            >
              {esMio && jugado ? (
                <ModalAlineacion resumen={contenido}>
                  <Suspense fallback={<Cargando />}>
                    <PartidoDetalle partidoId={p.id} />
                  </Suspense>
                </ModalAlineacion>
              ) : (
                contenido
              )}
            </li>
          )
        })}
      </ul>

      {descansan.length > 0 && (
        <p className="mt-6 break-words text-center text-sm text-azul-300 md:mt-8 md:text-base lg:landscape:mt-6 lg:landscape:text-sm">
          Descansa: <span className="text-white">{descansan.join(', ')}</span>
        </p>
      )}
    </div>
  )
}

export default function Resultados({
  searchParams,
}: {
  searchParams: Promise<{ jornada?: string }>
}) {
  return (
    <main>
      <Titulo etiqueta="Toda la liga">Resultados</Titulo>
      <Suspense fallback={<Cargando />}>
        <Panel searchParams={searchParams} />
      </Suspense>
    </main>
  )
}