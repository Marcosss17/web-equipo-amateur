export default function Titulo({
  etiqueta,
  children,
}: {
  etiqueta?: string
  children: React.ReactNode
}) {
  return (
    <header className="fade-up mb-8">
      {etiqueta && (
        <p className="text-xs uppercase tracking-[0.4em] text-oro">{etiqueta}</p>
      )}
      <h1 className="mt-2 text-4xl font-bold uppercase tracking-tight sm:text-5xl">
        {children}
      </h1>
      <div className="mt-4 h-px w-24 bg-gradient-to-r from-oro to-transparent" />
    </header>
  )
}