import Menu from '@/components/Menu'
import Footer from '@/components/Footer'

export default function InicioLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <div className="relative flex-1">
        <div className="absolute inset-x-0 top-0 z-20">
          <Menu />
        </div>
        <div className="mx-auto max-w-5xl px-4 pb-8">{children}</div>
      </div>
      <Footer />
    </>
  )
}