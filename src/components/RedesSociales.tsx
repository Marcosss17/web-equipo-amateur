import type { IconType } from 'react-icons'
import {
  FaInstagram,
  FaEnvelope,
} from 'react-icons/fa6'


const REDES: { nombre: string; href: string; Icono: IconType }[] = [
  { nombre: 'Instagram', href: 'https://instagram.com/pomperos_f.c', Icono: FaInstagram },
  { nombre: 'Correo', href: 'mailto:pomperosfc@gmail.com', Icono: FaEnvelope },
]


export default function RedesSociales() {
  const activas = REDES.filter((r) => r.href)
  if (activas.length === 0) return null

  return (
    <ul className="flex flex-wrap gap-3">
      {activas.map(({ nombre, href, Icono }) => (
        <li key={nombre}>
          <a
            href={href}
            target={href.startsWith('mailto:') ? undefined : '_blank'}
            rel={href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
            aria-label={nombre}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-azul-700 text-azul-300 transition hover:border-oro hover:text-oro"
          >
            <Icono className="h-5 w-5" />
          </a>
        </li>
      ))}
    </ul>
  )
}
