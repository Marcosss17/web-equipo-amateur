import { Suspense } from 'react'
import { supabase } from '@/lib/supabase'
import { temporadaActual, miEquipo, uno } from '@/lib/consultas'
import { retraso } from '@/lib/animacion'
import Titulo from '@/components/Titulo'
import Cargando from '@/components/Cargando'
import { textoError } from '@/lib/errores'

// Espaciado de la tabla: móvil, tablet y ordenador en horizontal
const cab = 'px-3 py-3 md:px-5 md:py-4 lg:landscape:px-3 lg:landscape:py-3'
const celda = 'px-3 py-2.5 md:px-5 md:py-4 lg:landscape:px-3 lg:landscape:py-2.5'

type JugadorRef = { id: number; nombre: string }
type NormaRef = { descripcion: string }
type Multa = {
  id: number
  importe: number | string
  fecha: string
  pagada: boolean
  nota: string | null
  partido_id: number | null
  jugadores: JugadorRef | JugadorRef[] | null
  normas: NormaRef | NormaRef[] | null
}
type Norma = { id: number; descripcion: string; importe: number | string }

const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })

function Dato({
  etiqueta,
  valor,
  indice,
  destacado,
}: {
  etiqueta: string
  valor: string
  indice: number
  destacado?: boolean
}) {
  return (
    <div
      className="fade-up rounded-xl border border-azul-700 bg-azul-900 p-5 text-center transition hover:border-oro hover:shadow-[0_0_30px_-12px_var(--color-oro)] md:p-8 lg:landscape:p-5"
      style={retraso(indice, 0.1)}
    >
      <div
        className={`text-4xl font-bold md:text-6xl lg:landscape:text-4xl ${
          destacado ? 'text-oro' : ''
        }`}
      >
        {valor}
      </div>
      <div className="mt-2 text-xs uppercase tracking-[0.2em] text-azul-300 md:mt-3 md:text-base lg:landscape:mt-2 lg:landscape:text-xs">
        {etiqueta}
      </div>
    </div>
  )
}

function Seccion({
  titulo,
  indice,
  children,
}: {
  titulo: string
  indice: number
  children: React.ReactNode
}) {
  return (
    <section className="fade-up" style={retraso(indice, 0.12)}>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-oro md:mb-4 md:text-lg lg:landscape:mb-3 lg:landscape:text-sm">
        {titulo}
      </h2>
      {children}
    </section>
  )
}

async function Panel() {
  const [temporada, mio] = await Promise.all([temporadaActual(), miEquipo()])

  const [multasRes, normasRes, ultimoRes] = await Promise.all([
    supabase
      .from('multas')
      .select(
        'id, importe, fecha, pagada, nota, partido_id, jugadores(id, nombre), normas(descripcion)'
      )
      .order('fecha', { ascending: false })
      .order('id', { ascending: false }),
    supabase
      .from('normas')
      .select('id, descripcion, importe')
      .eq('activa', true)
      .order('importe', { ascending: false }),
    // Último partido jugado por mi equipo en la temporada actual
    temporada && mio
      ? supabase
          .from('partidos')
          .select('id, jornada')
          .eq('temporada_id', temporada.id)
          .eq('estado', 'jugado')
          .or(`equipo_local_id.eq.${mio.id},equipo_visitante_id.eq.${mio.id}`)
          .order('jornada', { ascending: false })
          .limit(1)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ])

  if (multasRes.error || normasRes.error) {
    return (
      <p className="text-oro">
        No se pudo cargar el bote: {multasRes.error?.message ?? normasRes.error?.message}
      </p>
    )
  }

  const multas = (multasRes.data ?? []) as unknown as Multa[]
  const normas = (normasRes.data ?? []) as Norma[]
  const ultimo = ultimoRes.data as { id: number; jornada: number } | null

  const enBote = multas.filter((m) => m.pagada).reduce((s, m) => s + Number(m.importe), 0)

  // Resumen por jugador
  const porJugador = new Map<number, { nombre: string; multas: number; total: number }>()
  for (const m of multas) {
    const j = uno(m.jugadores)
    if (!j) continue
    const fila = porJugador.get(j.id) ?? { nombre: j.nombre, multas: 0, total: 0 }
    fila.multas += 1
    fila.total += Number(m.importe)
    porJugador.set(j.id, fila)
  }
  const jugadores = Array.from(porJugador.entries())
    .map(([id, f]) => ({ id, ...f }))
    .sort((a, b) => b.total - a.total)

  // Multas de la última jornada jugada por mi equipo
  const deLaJornada = ultimo ? multas.filter((m) => m.partido_id === ultimo.id) : []
  const totalJornada = deLaJornada.reduce((s, m) => s + Number(m.importe), 0)

    return (
    <div className="space-y-10 md:space-y-14 lg:landscape:space-y-10">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-5 lg:landscape:gap-3">
        <Dato indice={0} etiqueta="En el bote" valor={euros.format(enBote)} destacado />
        <Dato indice={1} etiqueta="Multas puestas" valor={String(multas.length)} />
      </div>

      <Seccion titulo="Por jugador" indice={2}>
        {jugadores.length === 0 ? (
          <p className="text-azul-300 md:text-lg lg:landscape:text-base">Aún no hay multas.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-azul-700">
            <table className="w-full min-w-[320px] text-sm md:text-lg lg:landscape:text-sm">
              <thead className="bg-azul-800 text-xs uppercase tracking-wider text-azul-300 md:text-sm lg:landscape:text-xs">
                <tr>
                  <th className={`${cab} text-left`}>Jugador</th>
                  <th className={cab}>Multas</th>
                  <th className={cab}>Importe total</th>
                </tr>
              </thead>
              <tbody>
                {jugadores.map((j, i) => (
                  <tr
                    key={j.id}
                    className="fade-up border-t border-azul-700 bg-azul-900 text-center transition hover:bg-azul-800"
                    style={retraso(i, 0.04, 15)}
                  >
                    <td className={`${celda} text-left`}>{j.nombre}</td>
                    <td className={celda}>{j.multas}</td>
                    <td className={`${celda} font-bold text-oro`}>
                      {euros.format(j.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Seccion>

      <Seccion
        titulo={ultimo ? `Multas de la jornada ${ultimo.jornada}` : 'Multas de la última jornada'}
        indice={3}
      >
        {!ultimo ? (
          <p className="text-azul-300 md:text-lg lg:landscape:text-base">
            Aún no se ha jugado ninguna jornada.
          </p>
        ) : deLaJornada.length === 0 ? (
          <p className="rounded-xl border border-dashed border-azul-700 p-5 text-center text-azul-300 md:p-8 md:text-lg lg:landscape:p-5 lg:landscape:text-base">
            No ha habido multas en la última jornada.
          </p>
        ) : (
          <>
            <ul className="space-y-2 md:space-y-3 lg:landscape:space-y-2">
              {deLaJornada.map((m, i) => {
                const concepto = uno(m.normas)?.descripcion ?? m.nota ?? 'Multa'
                return (
                  <li
                    key={m.id}
                    className="fade-up flex items-center justify-between gap-3 rounded-xl border border-azul-700 bg-azul-900 p-3 transition hover:border-oro md:p-5 lg:landscape:p-3"
                    style={retraso(i, 0.05)}
                  >
                    <div className="min-w-0">
                      <div className="break-words font-medium md:text-xl lg:landscape:text-base">
                        {uno(m.jugadores)?.nombre}
                      </div>
                      <div className="break-words text-xs text-azul-300 md:text-base lg:landscape:text-xs">
                        {concepto}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 md:gap-4 lg:landscape:gap-3">
                      <span className="font-bold md:text-2xl lg:landscape:text-base">
                        {euros.format(Number(m.importe))}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-xs md:px-3 md:py-1 md:text-sm lg:landscape:px-2 lg:landscape:py-0.5 lg:landscape:text-xs ${
                          m.pagada
                            ? 'border-oro bg-oro text-azul-950'
                            : 'border-azul-700 text-azul-300'
                        }`}
                      >
                        {m.pagada ? 'Pagada' : 'Pendiente'}
                      </span>
                    </div>
                  </li>
                )
              })}
            </ul>
            <p className="mt-3 text-right text-sm text-azul-300 md:mt-4 md:text-lg lg:landscape:mt-3 lg:landscape:text-sm">
              Total de la jornada:{' '}
              <span className="font-bold text-oro">{euros.format(totalJornada)}</span>
            </p>
          </>
        )}
      </Seccion>

      <Seccion titulo="Normas" indice={4}>
        {normas.length === 0 ? (
          <p className="text-azul-300 md:text-lg lg:landscape:text-base">Aún no hay normas.</p>
        ) : (
          <ul className="divide-y divide-azul-700 rounded-xl border border-azul-700 bg-azul-900 md:text-lg lg:landscape:text-base">
            {normas.map((n) => (
              <li
                key={n.id}
                className="flex items-center justify-between gap-3 px-4 py-3 md:px-6 md:py-4 lg:landscape:px-4 lg:landscape:py-3"
              >
                <span className="break-words">{n.descripcion}</span>
                <span className="shrink-0 font-bold text-oro md:text-xl lg:landscape:text-base">
                  {euros.format(Number(n.importe))}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Seccion>
    </div>
  )
}

export default function Bote() {
  return (
    <main>
      <Titulo etiqueta="Multas y normas">Bote</Titulo>
      <Suspense fallback={<Cargando />}>
        <Panel />
      </Suspense>
    </main>
  )
}