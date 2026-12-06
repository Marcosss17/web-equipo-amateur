import { Suspense } from 'react'
import { supabase } from '@/lib/supabase'
import { temporadaActual } from '@/lib/consultas'
import { retraso } from '@/lib/animacion'
import Titulo from '@/components/Titulo'
import Escudo from '@/components/Escudo'
import Cargando from '@/components/Cargando'

// Espaciado de las celdas: móvil, tablet (md) y ordenador en horizontal
const celda = 'px-2 py-2.5 md:px-4 md:py-4 lg:landscape:px-2 lg:landscape:py-2.5'
const celdaAncha = 'px-3 py-2.5 md:px-5 md:py-4 lg:landscape:px-3 lg:landscape:py-2.5'
const cab = 'px-2 py-3 md:px-4 md:py-4 lg:landscape:px-2 lg:landscape:py-3'
const cabAncha = 'px-3 py-3 md:px-5 md:py-4 lg:landscape:px-3 lg:landscape:py-3'

type Fila = {
  id: number
  nombre: string
  es_mi_equipo: boolean
  pj: number
  pg: number
  pe: number
  pp: number
  gf: number
  gc: number
  dg: number
  puntos: number
}

async function Tabla() {
  const temporada = await temporadaActual()
  if (!temporada) {
    return <p className="text-azul-300">Falta marcar la temporada actual.</p>
  }

const [{ data, error }, { data: equipos }] = await Promise.all([
  supabase
    .from('clasificacion')
    .select('*')
    .eq('temporada_id', temporada.id)
    .order('puntos', { ascending: false })
    .order('dg', { ascending: false })
    .order('gf', { ascending: false }),
  supabase.from('equipos').select('id, escudo_url'),
])

const escudos = new Map(
  (equipos ?? []).map((e) => [e.id as number, e.escudo_url as string | null])
)

  if (error) return <p className="text-oro">No se pudo cargar la clasificación.</p>

  const filas = (data ?? []) as Fila[]

  if (filas.length === 0) {
    return <p className="text-azul-300">Aún no hay partidos cargados.</p>
  }

    return (
    <div className="fade-up overflow-x-auto rounded-xl border border-azul-700">
      <table className="w-full min-w-[520px] text-sm md:text-lg lg:landscape:text-sm">
        <thead className="bg-azul-800 text-xs uppercase tracking-wider text-azul-300 md:text-sm lg:landscape:text-xs">
          <tr>
            <th className={`${cabAncha} text-left`}>#</th>
            <th className={`${cabAncha} text-left`}>Equipo</th>
            <th className={cab}>PJ</th>
            <th className={cab}>G</th>
            <th className={cab}>E</th>
            <th className={cab}>P</th>
            <th className={cab}>GF</th>
            <th className={cab}>GC</th>
            <th className={cab}>DG</th>
            <th className={`${cabAncha} text-oro`}>Pts</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((f, i) => (
            <tr
              key={f.id}
              className={`fade-up border-t border-azul-700 text-center transition ${
                f.es_mi_equipo
                  ? 'bg-azul-800 font-semibold text-oro'
                  : 'bg-azul-900 hover:bg-azul-800'
              }`}
              style={retraso(i, 0.04, 15)}
            >
              <td className={`${celdaAncha} text-left`}>{i + 1}</td>
              <td className={`${celdaAncha} text-left`}>
                <span className="flex items-center gap-2 md:gap-3 lg:landscape:gap-2">
                  <Escudo
                    url={escudos.get(f.id) ?? null}
                    nombre={f.nombre}
                    className="h-6 w-6 md:h-10 md:w-10 lg:landscape:h-6 lg:landscape:w-6"
                  />
                  {f.nombre}
                </span>
              </td>
              <td className={celda}>{f.pj}</td>
              <td className={celda}>{f.pg}</td>
              <td className={celda}>{f.pe}</td>
              <td className={celda}>{f.pp}</td>
              <td className={celda}>{f.gf}</td>
              <td className={celda}>{f.gc}</td>
              <td className={celda}>{f.dg}</td>
              <td
                className={`${celdaAncha} text-base font-bold text-oro md:text-2xl lg:landscape:text-base`}
              >
                {f.puntos}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function Clasificacion() {
  return (
    <main>
      <Titulo etiqueta="Liga">Clasificación</Titulo>
      <Suspense fallback={<Cargando />}>
        <Tabla />
      </Suspense>
    </main>
  )
}