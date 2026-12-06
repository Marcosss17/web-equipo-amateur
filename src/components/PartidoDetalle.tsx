import { supabase } from '@/lib/supabase'
import { miEquipo, uno } from '@/lib/consultas'
import Escudo from '@/components/Escudo'
import Alineacion, { type Linea, type Estadistica } from '@/components/Alineacion'
import { textoError } from '@/lib/errores'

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

export default async function PartidoDetalle({ partidoId }: { partidoId: number }) {
  const mio = await miEquipo()

  const { data, error } = await supabase
    .from('partidos')
    .select(SELECT)
    .eq('id', partidoId)
    .maybeSingle()

  if (error) return <p className="text-oro">{textoError(error.message)}</p>
  if (!data) return <p className="text-azul-300">No se ha encontrado el partido.</p>

  const p = data as unknown as Partido

  // Solo hay alineación en los partidos de mi equipo
  if (!mio || (p.equipo_local_id !== mio.id && p.equipo_visitante_id !== mio.id)) {
    return <p className="text-azul-300">Solo hay alineación de los partidos de tu equipo.</p>
  }

  const [alRes, estRes] = await Promise.all([
    supabase
      .from('alineaciones')
      .select(
        'titular, puesto, nota, jugadores(id, nombre, dorsal, foto_url, foto_zoom, foto_pos, foto_ajuste)'
      )
      .eq('partido_id', p.id),
    supabase
      .from('estadisticas')
      .select('jugador_id, goles, asistencias, amarillas, rojas, porteria_cero')
      .eq('partido_id', p.id),
  ])

  const lineas = (alRes.data ?? []) as unknown as Linea[]
  const estadisticas = (estRes.data ?? []) as Estadistica[]
  const titulares = lineas.filter((l) => l.titular).length

  const l = uno(p.local)
  const v = uno(p.visitante)
  const campo = uno(p.campos)
  const jugado = p.estado === 'jugado' && p.goles_local !== null && p.goles_visitante !== null

  const fecha = p.fecha
    ? new Date(p.fecha + 'T00:00:00').toLocaleDateString('es-ES', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      })
    : 'Fecha por confirmar'
  const hora = p.hora ? ` · ${p.hora.slice(0, 5)}` : ''

  return (
    <div>
      <section className="rounded-xl border border-azul-700 bg-azul-900 p-5">
        <div className="mb-4 text-center text-xs uppercase tracking-[0.2em] text-azul-300">
          Jornada {p.jornada} · {fecha}
          {hora}
          {campo ? ` · ${campo.nombre}` : ''}
        </div>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div
            className={`flex flex-col items-center gap-2 text-center font-medium ${
              p.equipo_local_id === mio.id ? 'text-oro' : ''
            }`}
          >
            <Escudo url={l?.escudo_url ?? null} nombre={l?.nombre ?? '?'} className="h-14 w-14" />
            <span>{l?.nombre}</span>
          </div>

          <div className="min-w-[5rem] text-center">
            {jugado ? (
              <span className="text-4xl font-bold">
                {p.goles_local} - {p.goles_visitante}
              </span>
            ) : (
              <span className="text-sm text-azul-300">vs</span>
            )}
          </div>

          <div
            className={`flex flex-col items-center gap-2 text-center font-medium ${
              p.equipo_visitante_id === mio.id ? 'text-oro' : ''
            }`}
          >
            <Escudo url={v?.escudo_url ?? null} nombre={v?.nombre ?? '?'} className="h-14 w-14" />
            <span>{v?.nombre}</span>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-oro">
          Alineación y notas
        </h2>

        {alRes.error ? (
          <p className="text-oro">{textoError(alRes.error.message)}</p>
        ) : lineas.length === 0 ? (
          <p className="text-azul-300">Aún no hay alineación cargada para este partido.</p>
        ) : (
          <>
            {titulares !== 7 && (
              <p className="mb-4 text-center text-xs text-azul-300">
                Hay {titulares} titulares cargados y el campo necesita 7 (del puesto 1 al 7).
              </p>
            )}
            <Alineacion
              formacion={p.formacion}
              lineas={lineas}
              estadisticas={estadisticas}
            />
            {estRes.error ? (
              <p className="mt-4 text-center text-xs text-oro">
                {textoError(estRes.error.message)}
              </p>
            ) : estadisticas.length === 0 ? (
              <p className="mt-4 text-center text-xs text-azul-300">
                Aún no hay estadísticas (goles, asistencias, tarjetas) cargadas para este partido.
              </p>
            ) : null}
          </>
        )}
      </section>
    </div>
  )
}