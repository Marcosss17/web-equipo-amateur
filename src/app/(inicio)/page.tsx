import { Suspense } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { temporadaActual, miEquipo, uno } from '@/lib/consultas'

type Rel = { nombre: string; escudo_url: string | null }
type Campo = { nombre: string; maps_url: string | null }
type Partido = {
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
type MiEquipo = { id: number; nombre: string; escudo_url: string | null }

const SELECT =
  'jornada, fecha, hora, goles_local, goles_visitante, estado, equipo_local_id, local:equipos!equipo_local_id(nombre, escudo_url), visitante:equipos!equipo_visitante_id(nombre, escudo_url), campos(nombre, maps_url)'


function formatoFecha(fecha: string | null, hora: string | null) {
  if (!fecha) return 'Fecha por confirmar'
  const f = new Date(fecha + 'T00:00:00').toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  return hora ? `${f} · ${hora.slice(0, 5)}` : f
}

function Escudo({ url, nombre }: { url: string | null; nombre: string }) {
  if (url) {
    return (
      <>
        <img
          src={url}
          alt={`Escudo de ${nombre}`}
          className="h-full w-full object-contain"
        />
      </>
    )
  }
  return (
    <div className="flex h-full w-full items-center justify-center rounded-full border-4 border-oro/40 text-9xl font-bold text-oro/40">
      {nombre.charAt(0)}
    </div>
  )
}

function Marco({
  fondo,
  barra,
  children,
}: {
  fondo?: React.ReactNode
  barra?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <section className="[--escudo-top:9rem] [--escudo-gap:1.5rem] md:[--escudo-gap:5rem] relative left-1/2 mb-12 flex min-h-[85svh] w-screen -translate-x-1/2 items-end justify-center overflow-hidden md:min-h-0 md:items-start lg:landscape:min-h-[75vh] lg:landscape:items-center">
      <div className="absolute inset-0 bg-gradient-to-br from-azul-800 to-azul-950" />
      {fondo}
      <div className="absolute inset-0 bg-gradient-to-b from-azul-950/50 via-azul-950/30 to-azul-950" />
      <div className="relative z-10 px-4 pb-24 pt-[calc(var(--escudo-top)+40vw+var(--escudo-gap))] text-center lg:landscape:pt-10">{children}</div>
    </section>
  )
}

function Portada({ partido, mio }: { partido: Partido | null; mio: MiEquipo | null }) {
  const local = partido ? uno(partido.local) : null
  const visitante = partido ? uno(partido.visitante) : null
  const mioEsLocal = partido ? partido.equipo_local_id === mio?.id : true

  // Escudos de fondo: izquierda = local, derecha = visitante
  const izquierda = partido ? local : mio
  const derecha = partido ? visitante : null

  const fondo = (
  <>
    {izquierda && (
      <div className="absolute left-[3%] top-[calc(var(--escudo-top)+20vw)] aspect-square w-[min(40vw,420px,40vh)] -translate-y-1/2 opacity-30 lg:landscape:top-1/2">
        <div className="kenburns h-full w-full">
          <Escudo url={izquierda.escudo_url} nombre={izquierda.nombre} />
        </div>
      </div>
    )}
    {derecha && (
      <div className="absolute right-[3%] top-[calc(var(--escudo-top)+20vw)] aspect-square w-[min(40vw,420px,40vh)] -translate-y-1/2 opacity-30 lg:landscape:top-1/2">
        <div className="kenburns h-full w-full">
          <Escudo url={derecha.escudo_url} nombre={derecha.nombre} />
        </div>
      </div>
    )}
  </>
)

  const fecha = partido?.fecha
    ? new Date(partido.fecha + 'T00:00:00').toLocaleDateString('es-ES', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      })
    : 'Fecha por confirmar'
  const hora = partido?.hora ? partido.hora.slice(0, 5) : 'Hora por confirmar'

  const barra = (
    <div className="absolute inset-x-0 bottom-0 z-10 border-t border-oro/30 bg-azul-950/60 backdrop-blur">
      {partido ? (
        <div className="mx-auto flex max-w-5xl items-center justify-center gap-6 px-4 py-4 text-center">
          <div>
            <div className="text-[10px] uppercase tracking-[0.3em] text-azul-300">Fecha</div>
            <div className="text-lg font-semibold capitalize sm:text-2xl">{fecha}</div>
          </div>
          <div className="h-10 w-px bg-oro/40" />
          <div>
            <div className="text-[10px] uppercase tracking-[0.3em] text-azul-300">Hora</div>
            <div className="text-lg font-semibold text-oro sm:text-2xl">{hora}</div>
          </div>
        </div>
      ) : (
        <p className="px-4 py-5 text-center text-sm uppercase tracking-[0.3em] text-azul-300">
          Sin partidos programados
        </p>
      )}
    </div>
  )

  return (
    <Marco fondo={fondo} barra={barra}>
      {partido && local && visitante ? (
        <>
          <p className="fade-up text-xs uppercase tracking-[0.4em] text-oro">
            Próximo partido · Jornada {partido.jornada}
          </p>
          <h1
            className="fade-up mt-4 text-4xl font-bold uppercase tracking-tight sm:text-6xl"
            style={{ '--delay': '0.15s' } as React.CSSProperties}
          >
            <span className={mioEsLocal ? 'text-oro' : ''}>{local.nombre}</span>
            <span className="mx-3 align-middle text-2xl text-azul-300">vs</span>
            <span className={!mioEsLocal ? 'text-oro' : ''}>{visitante.nombre}</span>
          </h1>
        </>
      ) : (
        <>
          <p className="fade-up text-xs uppercase tracking-[0.4em] text-oro">
            Temporada 2026/27
          </p>
          <h1
            className="fade-up mt-4 text-5xl font-bold uppercase tracking-tight sm:text-7xl"
            style={{ '--delay': '0.15s' } as React.CSSProperties}
          >
            {mio?.nombre ?? 'Nombre del Equipo'}
          </h1>
        </>
      )}

      <div
        className="fade-up mt-8 flex justify-center gap-4"
        style={{ '--delay': '0.3s' } as React.CSSProperties}
      >
        <Link
          href="/plantilla"
          className="rounded-lg bg-oro px-6 py-2.5 font-medium text-azul-950 hover:bg-oro-claro"
        >
          Ver plantilla
        </Link>
        <Link
          href="/calendario"
          className="rounded-lg border border-oro/60 px-6 py-2.5 font-medium text-oro hover:bg-azul-800"
        >
          Calendario
        </Link>
      </div>
    </Marco>
  )
}

function Tarjeta({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-azul-700 bg-azul-900 p-5">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-oro">
        {titulo}
      </h2>
      {children}
    </section>
  )
}

function DetallePartido({ p, conMarcador }: { p: Partido; conMarcador: boolean }) {
  const campo = uno(p.campos)
  return (
    <>
      <div className="text-xs text-azul-300">
        Jornada {p.jornada} · {formatoFecha(p.fecha, p.hora)}
      </div>
      <div className="mt-2 text-lg font-medium">
        {uno(p.local)?.nombre} <span className="text-azul-300">vs</span>{' '}
        {uno(p.visitante)?.nombre}
      </div>
      {conMarcador && (
        <div className="mt-1 text-4xl font-bold">
          {p.goles_local} - {p.goles_visitante}
        </div>
      )}
      {campo && (
        <div className="mt-2 text-sm text-azul-300">
         
          {campo.maps_url && (
            <a
              href={campo.maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-2 text-oro hover:text-oro-claro"
            >
               📍 {campo.nombre}
            </a>
          )}
        </div>
      )}
    </>
  )
}

async function Contenido() {
  const [temporada, mio] = await Promise.all([temporadaActual(), miEquipo()])

  if (!temporada || !mio) {
    return (
      <>
        <Portada partido={null} mio={mio} />
        <p className="text-center text-azul-300">
          Falta marcar la temporada actual o tu equipo en la base de datos.
        </p>
      </>
    )
  }

  const consulta = () =>
    supabase
      .from('partidos')
      .select(SELECT)
      .eq('temporada_id', temporada.id)
      .or(`equipo_local_id.eq.${mio.id},equipo_visitante_id.eq.${mio.id}`)

  const [ultimo, proximo] = await Promise.all([
    consulta().eq('estado', 'jugado').order('jornada', { ascending: false }).limit(1).maybeSingle(),
    consulta().eq('estado', 'pendiente').order('jornada', { ascending: true }).limit(1).maybeSingle(),
  ])

  const u = ultimo.data as unknown as Partido | null
  const p = proximo.data as unknown as Partido | null

  return (
    <>
      <Portada partido={p} mio={mio} />
      <div className="grid gap-4 md:grid-cols-2">
        <Tarjeta titulo="Último resultado">
          {u ? (
            <DetallePartido p={u} conMarcador />
          ) : (
            <p className="text-azul-300">Aún no se ha jugado ningún partido.</p>
          )}
        </Tarjeta>
        <Tarjeta titulo="Próximo partido">
          {p ? (
            <DetallePartido p={p} conMarcador={false} />
          ) : (
            <p className="text-azul-300">No hay partidos programados.</p>
          )}
        </Tarjeta>
      </div>
    </>
  )
}

export default function Home() {
  return (
    <main>
      <Suspense fallback={<Marco />}>
        <Contenido />
      </Suspense>
    </main>
  )
}