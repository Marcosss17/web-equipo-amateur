export default function Escudo({
  url,
  nombre,
  className = 'h-8 w-8',
}: {
  url: string | null
  nombre: string
  className?: string
}) {
  if (url) {
    return (
      <img
        src={url}
        alt={`Escudo de ${nombre}`}
        loading="lazy"
        className={`${className} shrink-0 object-contain`}
      />
    )
  }
  return (
    <span
      className={`${className} flex shrink-0 items-center justify-center rounded-full border border-oro/40 text-xs font-bold text-oro/60`}
    >
      {nombre.charAt(0)}
    </span>
  )
}