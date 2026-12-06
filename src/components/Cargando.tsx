export function BarrasCarga() {
  return (
    <div className="flex h-10 items-end gap-1.5" aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => (
        <span
          key={i}
          className="barra-carga h-full w-1.5 rounded-full bg-oro"
          style={{ '--delay': `${i * 0.12}s` } as React.CSSProperties}
        />
      ))}
    </div>
  )
}

export default function Cargando({ texto = 'Cargando' }: { texto?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-4 py-16"
    >
      <BarrasCarga />
      <p className="text-xs uppercase tracking-[0.4em] text-azul-300">{texto}</p>
    </div>
  )
}