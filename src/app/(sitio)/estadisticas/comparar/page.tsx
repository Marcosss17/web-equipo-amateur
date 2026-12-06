import { Suspense } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { temporadaActual } from '@/lib/consultas'
import Titulo from '@/components/Titulo'
import Comparador, { type DatosJugador } from '@/components/Comparador'
import Cargando from '@/components/Cargando'
import { textoError } from '@/lib/errores'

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
type Acum = {
  partidos: number
  goles: number
  asistencias: number
  amarillas: number
  rojas: number
  mvps: number
  porterias: number
}

async function Datos() {
  const temporada = await temporadaActual()
  if (!temporada) {
    return <p className="text-azul-300">Falta marcar la temporada actual.</p>
  }

  const [jugRes, estRes, notRes] = await Promise.all([
    supabase
      .from('jugadores')
      .select('id, nombre, dorsal, posicion, foto_url, foto_zoom, foto_pos, foto_ajuste')
      .eq('activo', true)
      .order('dorsal'),
    supabase
      .from('estadisticas')
      .select(
        'jugador_id, goles, asistencias, amarillas, rojas, mvp, porteria_cero, partidos!inner(temporada_id)'
      )
      .eq('partidos.temporada_id', temporada.id),
    supabase
      .from('alineaciones')
      .select('jugador_id, nota, partidos!inner(temporada_id)')
      .eq('partidos.temporada_id', temporada.id)
      .not('nota', 'is', null),
  ])

  if (jugRes.error) return <p className="text-oro">{textoError(jugRes.error.message)}</p>
  if (estRes.error) return <p className="text-oro">{textoError(estRes.error.message)}</p>

  const est = (estRes.data ?? []) as unknown as Est[]
  // Si las notas fallan, se compara igualmente sin la nota media
  const notasRaw = (notRes.error ? [] : (notRes.data ?? [])) as unknown as Nota[]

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

  const datos: DatosJugador[] = ((jugRes.data ?? []) as Jug[]).map((j) => {
    const a = acum.get(j.id)
    const n = notas.get(j.id)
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
    }
  })

  return <Comparador jugadores={datos} />
}

export default function CompararJugadores() {
  return (
    <main>
      <Link
        href="/estadisticas"
        className="mb-6 inline-block text-xs uppercase tracking-[0.2em] text-azul-300 hover:text-oro"
      >
        ← Volver a estadísticas
      </Link>
      <Titulo etiqueta="Temporada actual">Comparar jugadores</Titulo>
      <Suspense fallback={<Cargando />}>
        <Datos />
      </Suspense>
    </main>
  )
}