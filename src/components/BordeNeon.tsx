import type { CSSProperties } from 'react'

type Props = {
  color?: string // cualquier color CSS, o una variable como 'var(--color-oro)'
  luces?: 1 | 2 // una luz o dos en lados opuestos
  grosor?: number // grosor de la línea, en px
  largo?: number // porcentaje del borde que ilumina cada luz (de 2 a 100)
  brillo?: number // lo que se extiende el resplandor, en px
  velocidad?: number // segundos que tarda en dar una vuelta
  radio?: string // redondeo del elemento, igual que el suyo (ej. '1rem')
}

// Se coloca dentro de un contenedor "relative", antes del contenido
export default function BordeNeon({
  color = 'var(--color-oro)',
  luces = 2,
  grosor = 3,
  largo = 25,
  brillo = 18,
  velocidad = 6,
  radio = '1rem',
}: Props) {
  // Con dos luces
  const maximo = luces === 2 ? 170 : 360
  const arco = Math.max(7, Math.min(maximo, (largo / 100) * 360))

  const estilo = {
    '--neon-color': color,
    '--neon-color-2': luces === 2 ? color : 'transparent',
    '--neon-grosor': `${grosor}px`,
    '--neon-arco': `${arco}deg`,
    '--neon-vel': `${velocidad}s`,
    '--neon-radio': radio,
  } as CSSProperties

  const capa = (px: number) => ({ '--neon-desenfoque': `${px}px` }) as CSSProperties

  return (
    <span className="neon" style={estilo} aria-hidden>
      <span className="neon-luz neon-brillo" style={capa(brillo)} />
      <span className="neon-luz neon-brillo" style={capa(brillo * 0.4)} />
      <span className="neon-luz" />
    </span>
  )
}