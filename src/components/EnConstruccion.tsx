export default function EnConstruccion({
  titulo,
  descripcion,
}: {
  titulo: string
  descripcion: string
}) {
  return (
    <main>
      <h1 className="mb-6 text-3xl font-bold">{titulo}</h1>
      <div className="rounded-xl border border-dashed border-azul-700 bg-azul-900 p-8 text-center">
        <p className="text-oro">Sección en construcción</p>
        <p className="mt-2 text-sm text-azul-300">{descripcion}</p>
      </div>
    </main>
  )
}