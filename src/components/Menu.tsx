import { Suspense } from 'react'
import Link from 'next/link'
import { miEquipo } from '@/lib/consultas'
import Escudo from '@/components/Escudo'
import MenuMovil from '@/components/MenuMovil'

const enlaces = [
  { href: '/plantilla', texto: 'Plantilla' },
  { href: '/calendario', texto: 'Calendario' },
  { href: '/resultados', texto: 'Resultados' },
  { href: '/clasificacion', texto: 'Clasificación' },
  { href: '/estadisticas', texto: 'Estadísticas' },
  { href: '/bote', texto: 'Bote' },
]

async function EscudoMenu() {
  const mio = await miEquipo()
  return (
    <Escudo
      url={mio?.escudo_url ?? null}
      nombre={mio?.nombre ?? 'Equipo'}
      className="h-10 w-10"
    />
  )
}

export default function Menu() {
  return (
    <header>
      <nav className="flex w-full items-center justify-between gap-4 px-4 py-4 sm:px-8 lg:landscape:justify-start">
        {/* Escudo a la izquierda, enlaza al inicio */}
        <Link
          href="/"
          aria-label="Ir al inicio"
          className="shrink-0 transition hover:scale-105"
        >
          <Suspense fallback={<span className="block h-10 w-10" />}>
            <EscudoMenu />
          </Suspense>
        </Link>

        {/* Móvil: botón de hamburguesa que abre el panel */}
        <MenuMovil enlaces={enlaces} />

        {/* Ordenador: opciones centradas */}
        <div className="hidden min-w-0 flex-1 overflow-x-auto lg:landscape:block">
          <ul className="mx-auto flex w-max gap-6 whitespace-nowrap">
            {enlaces.map((e) => (
              <li key={e.href}>
                <Link
                  href={e.href}
                  className="text-sm text-azul-300 transition hover:text-oro"
                >
                  {e.texto}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Hueco del mismo ancho que el escudo, para centrar las opciones */}
        <span className="hidden h-10 w-10 shrink-0 lg:landscape:block" />
      </nav>
    </header>
  )
}