import { supabase } from '@/lib/supabase'
import { temporadaActual } from '@/lib/consultas'
import type { DatosJugador } from '@/components/Comparador'

export type JugadorPlantilla = DatosJugador & {
  totalPartidos: number
  totalGoles: number
  totalAsistencias: number
  totalPorterias: number
}

type Jug = Pick<
  DatosJugador,
  'id' | 'nombre' | 'dorsal' | 'posicion' | 'foto_url' | 'foto_zoom' | 'foto_pos' | 'foto_ajuste'
>
type Est = {
  jugador_id: number
  goles: number
  asistencias: number
  amarillas: number
  rojas: number
  mvp: boolean
  porteria_cero: boolean
}
type Nota = { jugador_id: number; nota: number | string | null }
type Total = {
  id: number
  partidos: number
  goles: number
  asistencias: number
  porterias_cero: number
}
type Acum = {
  partidos: number
  goles: number
  asistencias: number
  amarillas: number
  rojas: number
  mvps: number
  porterias: number
}

export async function cargarJugadoresPlantilla(): Promise<{
  jugadores: JugadorPlantilla[]
  error: string | null
}> {
  const temporada = await temporadaActual()

  const [jugRes, totRes, estRes, notRes] = await Promise.all([
    supabase
      .from('jugadores')
      .select('id, nombre, dorsal, posicion, foto_url, foto_zoom, foto_pos, foto_ajuste')
      .eq('activo', true)
      .order('dorsal'),
    supabase.from('totales_jugador').select('id, partidos, goles, asistencias, porterias_cero'),
    temporada
      ? supabase
          .from('estadisticas')
          .select(
            'jugador_id, goles, asistencias, amarillas, rojas, mvp, porteria_cero, partidos!inner(temporada_id)'
          )
          .eq('partidos.temporada_id', temporada.id)
      : Promise.resolve({ data: [], error: null }),
    temporada
      ? supabase
          .from('alineaciones')
          .select('jugador_id, nota, partidos!inner(temporada_id)')
          .eq('partidos.temporada_id', temporada.id)
          .not('nota', 'is', null)
      : Promise.resolve({ data: [], error: null }),
  ])

  if (jugRes.error) return { jugadores: [], error: jugRes.error.message }
  if (estRes.error) return { jugadores: [], error: estRes.error.message }

  const est = (estRes.data ?? []) as unknown as Est[]
  // Si fallan las notas o los totales, se muestra igualmente sin ellos
  const notasRaw = (notRes.error ? [] : (notRes.data ?? [])) as unknown as Nota[]
  const totales = new Map(
    ((totRes.error ? [] : (totRes.data ?? [])) as Total[]).map((t) => [t.id, t])
  )

  const acum = new Map<number, Acum>()
  for (const e of est) {
    const a = acum.get(e.jugador_id) ?? {
      partidos: 0,
      goles: 0,
      asistencias: 0,
      amarillas: 0,
      rojas: 0,
      mvps: 0,
      porterias: 0,
    }
    a.partidos += 1
    a.goles += e.goles
    a.asistencias += e.asistencias
    a.amarillas += e.amarillas
    a.rojas += e.rojas
    a.mvps += e.mvp ? 1 : 0
    a.porterias += e.porteria_cero ? 1 : 0
    acum.set(e.jugador_id, a)
  }

  const notas = new Map<number, { suma: number; n: number }>()
  for (const x of notasRaw) {
    if (x.nota === null) continue
    const m = notas.get(x.jugador_id) ?? { suma: 0, n: 0 }
    m.suma += Number(x.nota)
    m.n += 1
    notas.set(x.jugador_id, m)
  }

  const jugadores: JugadorPlantilla[] = ((jugRes.data ?? []) as Jug[]).map((j) => {
    const a = acum.get(j.id)
    const n = notas.get(j.id)
    const t = totales.get(j.id)
    return {
      ...j,
      partidos: a?.partidos ?? 0,
      goles: a?.goles ?? 0,
      asistencias: a?.asistencias ?? 0,
      amarillas: a?.amarillas ?? 0,
      rojas: a?.rojas ?? 0,
      mvps: a?.mvps ?? 0,
      porterias: a?.porterias ?? 0,
      notaMedia: n && n.n > 0 ? n.suma / n.n : null,
      totalPartidos: t?.partidos ?? a?.partidos ?? 0,
      totalGoles: t?.goles ?? a?.goles ?? 0,
      totalAsistencias: t?.asistencias ?? a?.asistencias ?? 0,
      totalPorterias: t?.porterias_cero ?? a?.porterias ?? 0,
    }
  })

  return { jugadores, error: null }
}

export type StaffPlantilla = {
  id: number
  nombre: string // lo que ve la gente: el apodo, o el nombre si no hay apodo
  rol: string
  foto_url: string | null
  foto_zoom: number | string | null
  foto_pos: string | null
  foto_ajuste: 'cover' | 'contain' | null
  descripcion: string | null
  balance: { pj: number; pg: number; pe: number; pp: number; gf: number; gc: number } | null
}

type FilaStaff = {
  id: number
  nombre: string
  apodo: string | null
  rol: string
  foto_url: string | null
  foto_zoom: number | string | null
  foto_pos: string | null
  foto_ajuste: 'cover' | 'contain' | null
  descripcion: string | null
}

export async function cargarCuerpoTecnico(): Promise<{
  staff: StaffPlantilla[]
  error: string | null
}> {
  const temporada = await temporadaActual()

  const [staffRes, balRes] = await Promise.all([
    supabase
      .from('cuerpo_tecnico')
      .select('id, nombre, apodo, rol, foto_url, foto_zoom, foto_pos, foto_ajuste, descripcion')
      .eq('activo', true)
      .order('id'),
    temporada
      ? supabase
          .from('clasificacion')
          .select('pj, pg, pe, pp, gf, gc')
          .eq('temporada_id', temporada.id)
          .eq('es_mi_equipo', true)
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ])

  if (staffRes.error) return { staff: [], error: staffRes.error.message }

  const balance = (balRes.error ? null : balRes.data) as StaffPlantilla['balance']

  const staff: StaffPlantilla[] = ((staffRes.data ?? []) as FilaStaff[]).map((s) => ({
    id: s.id,
    nombre: s.apodo?.trim() || s.nombre,
    rol: s.rol,
    foto_url: s.foto_url,
    foto_zoom: s.foto_zoom,
    foto_pos: s.foto_pos,
    foto_ajuste: s.foto_ajuste,
    descripcion: s.descripcion,
    // El balance del equipo solo se muestra en la ficha del entrenador
    balance: s.rol.trim().toLowerCase() === 'entrenador' ? balance : null,
  }))

  return { staff, error: null }
}