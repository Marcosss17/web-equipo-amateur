import Menu from '@/components/Menu'
import Footer from '@/components/Footer'

export default function SitioLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Menu />
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pb-8 pt-2">{children}</div>
      <Footer />
    </>
  )
}