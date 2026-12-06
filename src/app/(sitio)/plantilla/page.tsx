import { Suspense } from 'react'
import Titulo from '@/components/Titulo'
import Cargando from '@/components/Cargando'
import CarruselPlantilla from '@/components/CarruselPlantilla'
import { cargarJugadoresPlantilla, cargarCuerpoTecnico } from '@/lib/datosJugadores'

async function Contenido() {
  const [jugadoresRes, staffRes] = await Promise.all([
    cargarJugadoresPlantilla(),
    cargarCuerpoTecnico(),
  ])

  if (jugadoresRes.error) return <p className="text-oro">Error: {jugadoresRes.error}</p>
  if (jugadoresRes.jugadores.length === 0 && staffRes.staff.length === 0) {
    return <p className="text-azul-300">No hay nadie para mostrar.</p>
  }

  return (
    <>
      <CarruselPlantilla jugadores={jugadoresRes.jugadores} staff={staffRes.staff} />
      {staffRes.error && (
        <p className="mt-4 text-center text-xs text-oro">
          Error en cuerpo técnico: {staffRes.error}
        </p>
      )}
    </>
  )
}

export default function Plantilla() {
  return (
    <main className="flex flex-1 flex-col">
      <Titulo etiqueta="Temporada actual">Plantilla</Titulo>
      <Suspense fallback={<Cargando />}>
        <Contenido />
      </Suspense>
    </main>
  )
}