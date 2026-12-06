import { uno } from '@/lib/consultas'

type Jug = {
  id: number
  nombre: string
  dorsal: number | null
  foto_url: string | null
  foto_zoom: number | string | null
  foto_pos: string | null
  foto_ajuste: 'cover' | 'contain' | null
}

export type Linea = {
  titular: boolean
  puesto: number | null
  nota: number | string | null
  jugadores: Jug | Jug[] | null
}

export type Estadistica = {
  jugador_id: number
  goles: number
  asistencias: number
  amarillas: number
  rojas: number
  porteria_cero: boolean
}

type Item = {
  titular: boolean
  puesto: number | null
  nota: number | null
  jugador: Jug
}

type Sitio = { x: number; y: number }

// Reparte los 7 puestos en el campo según la formación
function distribucion(formacion: string): Map<number, Sitio> {
  const partes = formacion.split('-').map(Number)
  const valida =
    partes.every((n) => Number.isInteger(n) && n > 0) &&
    partes.reduce((a, b) => a + b, 0) === 6
  const filas = [1, ...(valida ? partes : [3, 2, 1])]
  const k = filas.length - 1

  const mapa = new Map<number, Sitio>()
  let puesto = 1
  filas.forEach((n, fila) => {
    const y = fila === 0 ? 86 : k === 1 ? 40 : 66 - ((fila - 1) * 48) / (k - 1)
    for (let j = 0; j < n; j++) {
      mapa.set(puesto++, { x: ((j + 1) * 100) / (n + 1), y })
    }
  })
  return mapa
}

function Nota({ valor }: { valor: number }) {
  const alta = valor >= 8
  return (
    <span
      className={`rounded-full border px-1.5 py-0.5 text-[10px] font-bold leading-none ${
        alta
          ? 'border-oro bg-oro text-azul-950'
          : 'border-oro bg-azul-950 text-oro'
      }`}
    >
      {valor.toFixed(1)}
    </span>
  )
}

// Goles, asistencias, tarjetas y portería a cero del partido
function Stats({ e }: { e?: Estadistica }) {
  if (!e) return null
  const piezas: string[] = []
  if (e.goles > 0) piezas.push(`⚽${e.goles}`)
  if (e.asistencias > 0) piezas.push(`🅰️${e.asistencias}`)
  if (e.amarillas > 0) piezas.push(`🟨${e.amarillas}`)
  if (e.rojas > 0) piezas.push(`🟥${e.rojas}`)
  if (e.porteria_cero) piezas.push('🧤 a cero')
  if (piezas.length === 0) return null
  return (
    <span className="mt-0.5 flex flex-wrap justify-center gap-x-1.5 text-[10px] leading-tight text-azul-300">
      {piezas.map((p) => (
        <span key={p}>{p}</span>
      ))}
    </span>
  )
}

// Solo la foto, sin círculo ni borde.
function Foto({ j, tamano }: { j: Jug; tamano: string }) {
  if (j.foto_url) {
    const pos = j.foto_pos ?? '50% 20%'
    return (
      <span className={`${tamano} relative block overflow-hidden rounded-md`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={j.foto_url}
          alt={j.nombre}
          loading="lazy"
          className="h-full w-full"
          style={{
            objectFit: j.foto_ajuste ?? 'cover',
            objectPosition: pos,
            transform: `scale(${Number(j.foto_zoom ?? 1)})`,
            transformOrigin: pos,
          }}
        />
      </span>
    )
  }
  return (
    <span
      className={`${tamano} flex items-center justify-center rounded-full bg-oro text-lg font-bold text-azul-950`}
    >
      {j.dorsal ?? '-'}
    </span>
  )
}

export default function Alineacion({
  formacion,
  lineas,
  estadisticas = [],
}: {
  formacion: string
  lineas: Linea[]
  estadisticas?: Estadistica[]
}) {
  const items: Item[] = lineas.flatMap((l) => {
    const jugador = uno(l.jugadores)
    if (!jugador) return []
    return [
      {
        titular: l.titular,
        puesto: l.puesto,
        nota: l.nota === null ? null : Number(l.nota),
        jugador,
      },
    ]
  })

  const stats = new Map(estadisticas.map((e) => [e.jugador_id, e]))
  const sitios = distribucion(formacion)

  const titulares = items
    .filter((i) => i.titular && i.puesto !== null)
    .sort((a, b) => (a.puesto ?? 0) - (b.puesto ?? 0))
  const suplentes = items
    .filter((i) => !i.titular)
    .sort((a, b) => (a.jugador.dorsal ?? 99) - (b.jugador.dorsal ?? 99))

  return (
    <div
      className={`grid gap-8 ${
        suplentes.length > 0 ? 'lg:grid-cols-[minmax(0,26rem)_1fr]' : ''
      }`}
    >
      {/* Campo */}
      <div className="mx-auto w-full max-w-[26rem]">
        <p className="mb-3 text-center text-xs uppercase tracking-[0.2em] text-azul-300">
          Formación {formacion}
        </p>
        <div className="relative aspect-[100/140] w-full overflow-hidden rounded-xl border border-azul-700 bg-gradient-to-b from-azul-800 to-azul-900">
          <svg
            viewBox="0 0 100 140"
            className="absolute inset-0 h-full w-full text-oro/40"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.6"
            aria-hidden
          >
            <rect x="2" y="2" width="96" height="136" rx="2" />
            <line x1="2" y1="70" x2="98" y2="70" />
            <circle cx="50" cy="70" r="11" />
            <circle cx="50" cy="70" r="0.8" fill="currentColor" />
            <rect x="24" y="2" width="52" height="20" />
            <rect x="38" y="2" width="24" height="8" />
            <rect x="24" y="118" width="52" height="20" />
            <rect x="38" y="130" width="24" height="8" />
          </svg>

          {titulares.map((i) => {
            const s = sitios.get(i.puesto!)
            if (!s) return null
            return (
              <div
                key={i.jugador.id}
                className="absolute flex w-24 -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                style={{ left: `${s.x}%`, top: `${s.y}%` }}
              >
                <div className="relative">
                  <Foto j={i.jugador} tamano="h-16 w-16 sm:h-[4.5rem] sm:w-[4.5rem]" />
                  {i.nota !== null && (
                    <span className="absolute -right-3 -top-2">
                      <Nota valor={i.nota} />
                    </span>
                  )}
                </div>
                <span className="mt-1 w-full truncate text-center text-[10px] font-medium leading-tight">
                  {i.jugador.nombre}
                </span>
                <Stats e={stats.get(i.jugador.id)} />
              </div>
            )
          })}
        </div>
      </div>

      {/* Suplentes: foto, nota y lo que hicieron en el partido */}
      {suplentes.length > 0 && (
        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-oro">
            Suplentes
          </h3>
          <div className="flex flex-wrap gap-x-8 gap-y-6">
            {suplentes.map((i) => (
              <div key={i.jugador.id} className="flex items-start gap-2">
                <div className="flex w-20 flex-col items-center">
                  <Foto j={i.jugador} tamano="h-16 w-16 sm:h-[4.5rem] sm:w-[4.5rem]" />
                  <span className="mt-1 w-full truncate text-center text-[10px] font-medium leading-tight">
                    {i.jugador.nombre}
                  </span>
                  <Stats e={stats.get(i.jugador.id)} />
                </div>
                {i.nota !== null && <Nota valor={i.nota} />}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}