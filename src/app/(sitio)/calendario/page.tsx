import { Suspense } from 'react'
import { supabase } from '@/lib/supabase'
import { temporadaActual, miEquipo, uno } from '@/lib/consultas'
import { retraso } from '@/lib/animacion'
import Titulo from '@/components/Titulo'
import Escudo from '@/components/Escudo'
import Cargando from '@/components/Cargando'

type Rel = { nombre: string; escudo_url: string | null }
type Campo = { nombre: string; maps_url: string | null }
type Partido = {
  id: number
  jornada: number
  fecha: string | null
  hora: string | null
  goles_local: number | null
  goles_visitante: number | null
  estado: string
  equipo_local_id: number
  local: Rel | Rel[] | null
  visitante: Rel | Rel[] | null
  campos: Campo | Campo[] | null
}

function resultado(favor: number, contra: number) {
  if (favor > contra) return { letra: 'V', estilo: 'bg-oro text-azul-950 border-oro' }
  if (favor < contra) return { letra: 'D', estilo: 'border-azul-700 text-azul-300' }
  return { letra: 'E', estilo: 'border-oro text-oro' }
}

async function ListaPartidos() {
  const [temporada, mio] = await Promise.all([temporadaActual(), miEquipo()])

  if (!temporada || !mio) {
    return (
      <p className="text-azul-300">
        Falta marcar la temporada actual o tu equipo en la base de datos.
      </p>
    )
  }

  const { data, error } = await supabase
    .from('partidos')
    .select(
      'id, jornada, fecha, hora, goles_local, goles_visitante, estado, equipo_local_id, local:equipos!equipo_local_id(nombre, escudo_url), visitante:equipos!equipo_visitante_id(nombre, escudo_url), campos(nombre, maps_url)'
    )
    .eq('temporada_id', temporada.id)
    .or(`equipo_local_id.eq.${mio.id},equipo_visitante_id.eq.${mio.id}`)
    .order('jornada')

  if (error) return <p className="text-oro">No se pudo cargar el calendario.</p>

  const partidos = (data ?? []) as unknown as Partido[]

  if (partidos.length === 0) {
    return <p className="text-azul-300">Aún no hay partidos cargados.</p>
  }

  return (
    <ul className="space-y-3 md:space-y-4 lg:landscape:space-y-3">
      {partidos.map((p, i) => {
        const local = uno(p.local)?.nombre ?? '—'
        const visitante = uno(p.visitante)?.nombre ?? '—'
        const campo = uno(p.campos)
        const jugado = p.estado === 'jugado'
        const soyLocal = p.equipo_local_id === mio.id

        const fecha = p.fecha
          ? new Date(p.fecha + 'T00:00:00').toLocaleDateString('es-ES', {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
            })
          : 'Fecha por confirmar'
        const hora = p.hora ? ` · ${p.hora.slice(0, 5)}` : ''

        const res =
          jugado && p.goles_local !== null && p.goles_visitante !== null
            ? soyLocal
              ? resultado(p.goles_local, p.goles_visitante)
              : resultado(p.goles_visitante, p.goles_local)
            : null

        return (
          <li
            key={p.id}
            className="fade-up rounded-xl border border-azul-700 bg-azul-900 p-4 transition hover:border-oro hover:shadow-[0_0_30px_-12px_var(--color-oro)] md:p-6 lg:landscape:p-4"
            style={retraso(i, 0.06)}
          >
            {/* Línea superior: ocupa todo el ancho y cabe siempre en una línea */}
            <div className="whitespace-nowrap text-[10px] uppercase tracking-[0.05em] text-azul-300 min-[360px]:text-[11px] min-[360px]:tracking-[0.1em] sm:text-xs sm:tracking-[0.2em] md:text-sm lg:landscape:text-xs">
              Jornada {p.jornada} · {fecha}
              {hora}
            </div>

            <div className="mt-2 flex items-center justify-between gap-4 md:mt-3 lg:landscape:mt-2">
              {/* Equipos: uno encima del otro, y en fila solo en ordenador en horizontal */}
              <div className="flex min-w-0 flex-col gap-2 font-medium md:gap-3 md:text-xl lg:landscape:flex-row lg:landscape:flex-wrap lg:landscape:items-center lg:landscape:gap-2 lg:landscape:text-base">
                <span
                  className={`flex min-w-0 items-center gap-2 md:gap-3 ${soyLocal ? 'text-oro' : ''}`}
                >
                  <Escudo
                    url={uno(p.local)?.escudo_url ?? null}
                    nombre={local}
                    className="h-8 w-8 md:h-12 md:w-12 lg:landscape:h-8 lg:landscape:w-8"
                  />
                  <span className="truncate">{local}</span>
                </span>
                <span className="hidden text-azul-300 lg:landscape:inline">vs</span>
                <span
                  className={`flex min-w-0 items-center gap-2 md:gap-3 ${!soyLocal ? 'text-oro' : ''}`}
                >
                  <Escudo
                    url={uno(p.visitante)?.escudo_url ?? null}
                    nombre={visitante}
                    className="h-8 w-8 md:h-12 md:w-12 lg:landscape:h-8 lg:landscape:w-8"
                  />
                  <span className="truncate">{visitante}</span>
                </span>
              </div>

              {/* Resultado a la derecha */}
              <div className="flex shrink-0 items-center gap-3 md:gap-4 lg:landscape:gap-3">
                {jugado && res ? (
                  <>
                    <span className="text-2xl font-bold md:text-4xl lg:landscape:text-2xl">
                      {p.goles_local} - {p.goles_visitante}
                    </span>
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full border text-sm font-bold md:h-10 md:w-10 md:text-lg lg:landscape:h-7 lg:landscape:w-7 lg:landscape:text-sm ${res.estilo}`}
                    >
                      {res.letra}
                    </span>
                  </>
                ) : (
                  <span className="rounded-full border border-azul-700 px-3 py-0.5 text-xs uppercase tracking-wider text-azul-300 md:px-4 md:py-1 md:text-sm lg:landscape:px-3 lg:landscape:py-0.5 lg:landscape:text-xs">
                    Pendiente
                  </span>
                )}
              </div>
            </div>

            {campo && (
              <div className="mt-2 text-sm text-azul-300">
                {campo.maps_url && (
                  <a
                    href={campo.maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-2 text-oro hover:text-oro-claro"
                  >
                  📍{campo.nombre}
                  </a>
                )}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export default function Calendario() {
  return (
    <main>
      <Titulo etiqueta="Partidos">Calendario</Titulo>
      <Suspense fallback={<Cargando />}>
        <ListaPartidos />
      </Suspense>
    </main>
  )
}