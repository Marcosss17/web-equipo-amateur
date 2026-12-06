'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { JugadorPlantilla, StaffPlantilla } from '@/lib/datosJugadores'
import BordeNeon from '@/components/BordeNeon'

const POSICIONES = ['Portero', 'Defensa', 'Mediocentro', 'Delantero']
const FILTRO_STAFF = 'Cuerpo técnico'

// Ajustes del carrusel
const VELOCIDAD_AUTO = 7 // grados por segundo del giro automático
const INCLINACION = 0 // 0 = vista de frente
const SENSIBILIDAD = 0.35 // grados que gira por cada píxel arrastrado
const SEPARACION = 28 // hueco entre tarjetas (px)
const PERSPECTIVA = 2600 // más alto = anillo más plano
const ANCHO_MOVIL = 170 // ancho de cada tarjeta en móvil (px)
const ANCHO_ESCRITORIO = 260 // ancho de cada tarjeta en pantallas grandes (px)
const PERSPECTIVA_MOVIL = 1000 // más bajo = más profundidad (en móvil)
const FACTOR_RADIO_MOVIL = 2.5 // radio del anillo = ancho de tarjeta × este número (en móvil)
const ANCHO_TABLET_MAX = 360 // ancho máximo de las tarjetas en tablets altas (px)

type Rect = { left: number; top: number; width: number; height: number }
type Par = [string, string | number]

type Item =
  | { tipo: 'jugador'; clave: string; datos: JugadorPlantilla }
  | { tipo: 'staff'; clave: string; datos: StaffPlantilla }

type Abierto = { item: Item; origen: Rect }

type Foto = {
  nombre: string
  foto_url: string | null
  foto_zoom: number | string | null
  foto_pos: string | null
  foto_ajuste: 'cover' | 'contain' | null
  marca: string // lo que se ve si no hay foto: el dorsal o la inicial
}

function fotoDe(item: Item): Foto {
  if (item.tipo === 'jugador') {
    const j = item.datos
    return {
      nombre: j.nombre,
      foto_url: j.foto_url,
      foto_zoom: j.foto_zoom,
      foto_pos: j.foto_pos,
      foto_ajuste: j.foto_ajuste,
      marca: String(j.dorsal ?? '-'),
    }
  }
  const s = item.datos
  return {
    nombre: s.nombre,
    foto_url: s.foto_url,
    foto_zoom: s.foto_zoom,
    foto_pos: s.foto_pos,
    foto_ajuste: s.foto_ajuste,
    marca: s.nombre.charAt(0),
  }
}

function contenidoDe(item: Item): {
  izquierda: Par[]
  derecha: Par[]
  subtitulo: string
  extra: string | null
  descripcion: string | null
} {
  if (item.tipo === 'jugador') {
    const j = item.datos
    const portero = j.posicion === 'Portero'
    return {
      izquierda: [
        ['Partidos', j.partidos],
        ['Goles', j.goles],
        ['Asistencias', j.asistencias],
        portero
          ? ['Porterías a cero', j.porterias]
          : ['Goles / partido', j.partidos > 0 ? (j.goles / j.partidos).toFixed(2) : '0.00'],
      ],
      derecha: [
        ['MVPs', j.mvps],
        ['Nota media', j.notaMedia === null ? '–' : j.notaMedia.toFixed(1)],
        ['Amarillas', j.amarillas],
        ['Rojas', j.rojas],
      ],
      subtitulo: `${j.posicion}${j.dorsal !== null ? ` · ${j.dorsal}` : ''}`,
      extra: `En el club: ${j.totalPartidos} partidos · ${j.totalGoles} goles · ${j.totalAsistencias} asistencias${
        portero ? ` · ${j.totalPorterias} porterías a cero` : ''
      }`,
      descripcion: null,
    }
  }

  const s = item.datos
  const b = s.balance
  const dif = b ? b.gf - b.gc : 0
  return {
    izquierda: b
      ? [
          ['Partidos', b.pj],
          ['Ganados', b.pg],
          ['Empatados', b.pe],
          ['Perdidos', b.pp],
        ]
      : [],
    derecha: b
      ? [
          ['Goles a favor', b.gf],
          ['Goles en contra', b.gc],
          ['Dif. goles', dif > 0 ? `+${dif}` : String(dif)],
          ['% victorias', b.pj > 0 ? `${Math.round((b.pg / b.pj) * 100)}%` : '–'],
        ]
      : [],
    subtitulo: s.rol,
    extra: b ? 'Balance del equipo esta temporada' : null,
    descripcion: s.descripcion?.trim() || null,
  }
}

function Imagen({ f }: { f: Foto }) {
  if (f.foto_url) {
    const pos = f.foto_pos ?? '50% 20%'
    return (
      <>
        <img
          src={f.foto_url}
          alt={f.nombre}
          draggable={false}
          className="h-full w-full select-none"
          style={{
            objectFit: f.foto_ajuste ?? 'cover',
            objectPosition: pos,
            transform: `scale(${Number(f.foto_zoom ?? 1)})`,
            transformOrigin: pos,
          }}
        />
      </>
    )
  }
  return (
    <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-azul-800 to-azul-950 text-7xl font-bold text-azul-700">
      {f.marca}
    </span>
  )
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string | number }) {
  return (
    <div className="rounded-xl border border-azul-700 bg-azul-900/90 p-2 text-center md:p-3">
      <div className="text-lg font-bold text-oro md:text-2xl">{valor}</div>
      <div className="text-[9px] uppercase tracking-wider text-azul-300 md:text-xs">
        {etiqueta}
      </div>
    </div>
  )
}

function Columna({
  datos,
  visible,
  orden,
}: {
  datos: Par[]
  visible: boolean
  orden: string
}) {
  const retraso = visible ? '300ms' : '0ms'
  return (
    <div
      className={`grid w-full max-w-sm grid-cols-4 gap-2 md:w-44 md:max-w-none md:grid-cols-1 md:gap-3 lg:w-52 ${orden}`}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'none' : 'translateY(12px)',
        transition: `opacity 400ms ease ${retraso}, transform 400ms ease ${retraso}`,
      }}
    >
      {datos.map(([etiqueta, valor]) => (
        <Dato key={etiqueta} etiqueta={etiqueta} valor={valor} />
      ))}
    </div>
  )
}

function Detalle({
  item,
  origen,
  onCerrar,
}: {
  item: Item
  origen: Rect
  onCerrar: () => void
}) {
  const marcador = useRef<HTMLDivElement>(null)
  const [destino, setDestino] = useState<Rect | null>(null)
  const [visible, setVisible] = useState(false)

  const f = fotoDe(item)
  const { izquierda, derecha, subtitulo, extra, descripcion } = contenidoDe(item)

  const medir = useCallback(() => {
    const r = marcador.current?.getBoundingClientRect()
    if (r) setDestino({ left: r.left, top: r.top, width: r.width, height: r.height })
  }, [])

  useLayoutEffect(() => {
    medir()
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => setVisible(true))
    )
    window.addEventListener('resize', medir)
    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener('resize', medir)
    }
  }, [medir])

  const cerrar = useCallback(() => {
    setVisible(false)
    window.setTimeout(onCerrar, 450)
  }, [onCerrar])

  useEffect(() => {
    const previo = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cerrar()
    }
    window.addEventListener('keydown', tecla)
    return () => {
      document.body.style.overflow = previo
      window.removeEventListener('keydown', tecla)
    }
  }, [cerrar])

  const caja = visible && destino ? destino : origen
  const aparece = {
    opacity: visible ? 1 : 0,
    transition: `opacity 400ms ease ${visible ? '300ms' : '0ms'}`,
  }

  return (
    <>
      {/* Fondo desenfocado */}
      <div
        className="fixed inset-0 z-[70] bg-azul-950/85 backdrop-blur-sm transition-opacity duration-500"
        style={{ opacity: visible ? 1 : 0 }}
        onClick={cerrar}
      />

      {/* Estadísticas a los lados */}
      <div
        className="fixed inset-0 z-[71] flex items-center justify-center p-4"
        onClick={cerrar}
      >
        <div
          className="flex w-full max-w-5xl flex-col items-center gap-4 md:flex-row md:justify-center md:gap-8"
          onClick={(e) => e.stopPropagation()}
        >
          {izquierda.length > 0 && (
            <Columna datos={izquierda} visible={visible} orden="order-2 md:order-1" />
          )}

          <div className="order-1 flex flex-col items-center md:order-2">
            <div
              ref={marcador}
              className="h-[min(56vw,32vh)] w-[min(56vw,32vh)] md:h-[min(36vw,60vh,440px)] md:w-[min(36vw,60vh,440px)]"
            />
            <div className="mt-3 text-center" style={aparece}>
              <div className="text-xl font-bold uppercase tracking-tight md:text-2xl">
                {f.nombre}
              </div>
              <div className="text-sm text-oro">{subtitulo}</div>
              {extra && <div className="mt-1 text-xs text-azul-300">{extra}</div>}
              {descripcion && (
                <p className="mx-auto mt-2 line-clamp-4 max-w-sm text-sm leading-relaxed text-azul-300">
                  {descripcion}
                </p>
              )}
            </div>
          </div>

          {derecha.length > 0 && (
            <Columna datos={derecha} visible={visible} orden="order-3" />
          )}
        </div>
      </div>

      {/* La foto que se expande desde su tarjeta */}
            <div
        className="fixed z-[72] cursor-pointer"
        style={{
          left: caja.left,
          top: caja.top,
          width: caja.width,
          height: caja.height,
          transition: 'all 500ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        }}
        onClick={cerrar}
      >
        {/* Borde neón */}
        <div
          style={{
            opacity: visible ? 1 : 0,
            transition: `opacity 500ms ease ${visible ? '300ms' : '0ms'}`,
          }}
        >
          <BordeNeon radio="1rem" grosor={3} largo={35} brillo={18} velocidad={6} />
        </div>

        <div className="relative h-full w-full overflow-hidden rounded-2xl border border-oro/30 bg-azul-900 shadow-2xl">
          <Imagen f={f} />
        </div>
      </div>

      <button
        type="button"
        onClick={cerrar}
        aria-label="Cerrar"
        className="fixed right-4 top-4 z-[73] flex h-10 w-10 items-center justify-center rounded-full border border-oro/60 bg-azul-950/80 text-oro transition hover:bg-azul-800"
      >
        ✕
      </button>
    </>
  )
}

export default function CarruselPlantilla({
  jugadores,
  staff,
}: {
  jugadores: JugadorPlantilla[]
  staff: StaffPlantilla[]
}) {
  const [filtro, setFiltro] = useState<string | null>(null)
  const [dim, setDim] = useState({ w: ANCHO_ESCRITORIO, h: Math.round(ANCHO_ESCRITORIO * 1.3) })
  const [abierto, setAbierto] = useState<Abierto | null>(null)

  const movil = dim.w === ANCHO_MOVIL
  const anillo = useRef<HTMLDivElement>(null)
  const angulo = useRef(0)
  const velocidad = useRef(0)
  const arrastrando = useRef(false)
  const hover = useRef(false)
  const modalAbierto = useRef(false)
  const movido = useRef(0)
  const ultimoX = useRef(0)
  const ultimoT = useRef(0)

  // Tamaño de las tarjetas según la pantalla
  useEffect(() => {
        const ajustar = () => {
      const ancho = window.innerWidth
      const alto = window.innerHeight
      let w = ancho < 640 ? ANCHO_MOVIL : ANCHO_ESCRITORIO
      // Tablets en vertical: las tarjetas crecen con la altura de la pantalla
      if (ancho >= 640 && alto > ancho) {
        w = Math.round(Math.min(ANCHO_TABLET_MAX, Math.max(ANCHO_ESCRITORIO, alto * 0.24)))
      }
      setDim({ w, h: Math.round(w * 1.3) })
    }
    ajustar()
    window.addEventListener('resize', ajustar)
    return () => window.removeEventListener('resize', ajustar)
  }, [])

  useEffect(() => {
    modalAbierto.current = abierto !== null
  }, [abierto])

  // Jugadores primero y cuerpo técnico después
  const todos: Item[] = [
    ...jugadores.map((j) => ({ tipo: 'jugador' as const, clave: `j-${j.id}`, datos: j })),
    ...staff.map((s) => ({ tipo: 'staff' as const, clave: `s-${s.id}`, datos: s })),
  ]
  const lista =
    filtro === null
      ? todos
      : filtro === FILTRO_STAFF
        ? todos.filter((i) => i.tipo === 'staff')
        : todos.filter((i) => i.tipo === 'jugador' && i.datos.posicion === filtro)

  const N = lista.length
  const virtual = N >= 4 ? N : 7
  const paso = 360 / virtual
  const radio = movil
    ? dim.w * FACTOR_RADIO_MOVIL
    : Math.max((dim.w + SEPARACION) / (2 * Math.tan(Math.PI / virtual)), dim.w * 1.15)

  // En móvil, el arrastre se ajusta al radio para que las tarjetas sigan al dedo
  const sensibilidad = movil ? 180 / (Math.PI * radio) : SENSIBILIDAD
  const autoRotar = N >= 4
  const base = N >= 4 ? 0 : -((N - 1) * paso) / 2

  // Coloca el anillo al cambiar el filtro o el tamaño
  useLayoutEffect(() => {
    angulo.current = base
    velocidad.current = 0
    if (anillo.current) {
      anillo.current.style.transform = `translateZ(${-radio}px) rotateX(${INCLINACION}deg) rotateY(${base}deg)`
    }
  }, [base, radio, N])

  // Bucle de animación
  useEffect(() => {
    const ring = anillo.current
    if (!ring) return
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let ultimo = performance.now()

    const tick = (ahora: number) => {
      const dt = Math.min(0.05, (ahora - ultimo) / 1000)
      ultimo = ahora
      if (!arrastrando.current) {
        if (Math.abs(velocidad.current) > 2) {
          angulo.current += velocidad.current * dt
          velocidad.current *= Math.pow(0.05, dt)
        } else {
          velocidad.current = 0
          if (autoRotar && !reducir && !hover.current && !modalAbierto.current) {
            angulo.current += VELOCIDAD_AUTO * dt
          }
        }
      }
      ring.style.transform = `translateZ(${-radio}px) rotateX(${INCLINACION}deg) rotateY(${angulo.current}deg)`
      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [radio, autoRotar])

  // Arrastrar para girar, con inercia al soltar
  const alPulsar = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    arrastrando.current = true
    movido.current = 0
    ultimoX.current = e.clientX
    ultimoT.current = performance.now()
    velocidad.current = 0

    const mover = (ev: PointerEvent) => {
      const dx = ev.clientX - ultimoX.current
      const ahora = performance.now()
      const dt = Math.max(1, ahora - ultimoT.current) / 1000
      angulo.current += dx * sensibilidad
      velocidad.current = (dx * sensibilidad) / dt
      movido.current += Math.abs(dx)
      ultimoX.current = ev.clientX
      ultimoT.current = ahora
    }
    const soltar = () => {
      arrastrando.current = false
      window.removeEventListener('pointermove', mover)
      window.removeEventListener('pointerup', soltar)
      window.removeEventListener('pointercancel', soltar)
      if (performance.now() - ultimoT.current > 80) velocidad.current = 0
      velocidad.current = Math.max(-400, Math.min(400, velocidad.current))
    }
    window.addEventListener('pointermove', mover)
    window.addEventListener('pointerup', soltar)
    window.addEventListener('pointercancel', soltar)
  }

  const abrir = (item: Item, el: HTMLElement) => {
    if (movido.current > 6) return // era un arrastre, no un clic
    const r = el.getBoundingClientRect()
    setAbierto({
      item,
      origen: { left: r.left, top: r.top, width: r.width, height: r.height },
    })
  }

  const cerrarDetalle = useCallback(() => setAbierto(null), [])

  const chip = (activo: boolean) =>
    `rounded-full border px-3 py-1 text-sm transition ${
      activo
        ? 'border-oro bg-oro text-azul-950'
        : 'border-azul-700 text-azul-300 hover:border-oro hover:text-oro'
    }`

  return (
    <div>
        <div className="flex flex-1 flex-col">
        <button type="button" onClick={() => setFiltro(null)} className={chip(filtro === null)}>
          Todos
        </button>
        {POSICIONES.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setFiltro(p)}
            className={chip(filtro === p)}
          >
            {p}s
          </button>
        ))}
        {staff.length > 0 && (
          <button
            type="button"
            onClick={() => setFiltro(FILTRO_STAFF)}
            className={chip(filtro === FILTRO_STAFF)}
          >
            {FILTRO_STAFF}
          </button>
        )}
      </div>

      {/* Escena 3D a todo el ancho de la pantalla */}
      <div className="relative left-1/2 flex w-screen flex-1 -translate-x-1/2 overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-azul-950 to-transparent sm:hidden" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-azul-950 to-transparent sm:hidden" />
        <div
          className="relative flex-1 cursor-grab touch-pan-y select-none active:cursor-grabbing"
          style={{ minHeight: dim.h + 80, perspective: movil ? PERSPECTIVA_MOVIL : PERSPECTIVA }}
          onPointerDown={alPulsar}
          onPointerEnter={() => {
            hover.current = true
          }}
          onPointerLeave={() => {
            hover.current = false
          }}
        >
          <div
            ref={anillo}
            className="absolute inset-0"
            style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
          >
            {lista.map((item, i) => {
              const f = fotoDe(item)
              const etiqueta = item.tipo === 'jugador' ? item.datos.posicion : item.datos.rol
              return (
                <div
                  key={item.clave}
                  className="absolute"
                  style={{
                    left: '50%',
                    top: '50%',
                    width: dim.w,
                    height: dim.h,
                    marginLeft: -dim.w / 2,
                    marginTop: -dim.h / 2,
                    transformStyle: 'preserve-3d',
                    transform: `rotateY(${i * paso}deg) translateZ(${radio}px)`,
                  }}
                >
                  {/* Cara exterior: la que se ve de frente */}
                  <button
                    type="button"
                    aria-label={`Ver a ${f.nombre}`}
                    onClick={(e) => abrir(item, e.currentTarget)}
                    className="absolute inset-0 overflow-hidden rounded-[22px] border border-azul-700 bg-azul-900 text-left shadow-lg transition duration-300 hover:scale-[1.08] hover:border-oro"
                    style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                  >
                    <Imagen f={f} />
                    <span className="pointer-events-none absolute inset-x-0 bottom-0 block bg-gradient-to-t from-azul-950/90 via-azul-950/50 to-transparent p-3 pt-10">
                      <span className="block truncate text-sm font-semibold">{f.nombre}</span>
                      <span className="block text-[11px] text-oro">{etiqueta}</span>
                    </span>
                    {item.tipo === 'jugador' && (
                      <span className="pointer-events-none absolute left-3 top-2 text-3xl font-bold text-oro drop-shadow">
                        {item.datos.dorsal}
                      </span>
                    )}
                  </button>

                  {/* Cara interior: se ve atenuada al otro lado del anillo */}
                  <div
                    aria-hidden
                    className="absolute inset-0 overflow-hidden rounded-[22px] border border-azul-700"
                    style={{
                      transform: 'rotateY(180deg)',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      filter: 'brightness(0.35)',
                    }}
                  >
                    <Imagen f={f} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <p className="mt-2 text-center text-xs uppercase tracking-[0.2em] text-azul-300">
        Arrastra para girar · pulsa una tarjeta para ver más
      </p>

      {abierto &&
        createPortal(
          <Detalle
            key={abierto.item.clave}
            item={abierto.item}
            origen={abierto.origen}
            onCerrar={cerrarDetalle}
          />,
          document.body
        )}
    </div>
  )
}