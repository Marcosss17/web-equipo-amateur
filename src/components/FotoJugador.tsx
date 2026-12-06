export type JugadorFoto = {
  id: number
  nombre: string
  dorsal: number | null
  foto_url: string | null
  foto_zoom: number | string | null
  foto_pos: string | null
  foto_ajuste: 'cover' | 'contain' | null
}

export default function FotoJugador({
  j,
  tamano,
}: {
  j: JugadorFoto
  tamano: string
}) {
  if (j.foto_url) {
    const pos = j.foto_pos ?? '50% 20%'
    return (
      <span className={`${tamano} relative block overflow-hidden rounded-md`}>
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