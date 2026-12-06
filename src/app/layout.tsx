import type { Metadata } from 'next'
import './globals.css'
import Splash from '@/components/Splash'

export const metadata: Metadata = {
  title: 'Pomperos FC',
  description: 'Web oficial del equipo: plantilla, calendario y estadísticas',
  verification: {
  google: 'm5V-RFJ21_awctpvqe39ZSC5n7saIzVXXLpW5oLaihI',
},
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className="flex min-h-screen flex-col">
        <Splash />
        {children}
        {/* Si el navegador no tiene JavaScript, la pantalla de bienvenida no se queda tapando la web */}
        <noscript>
          <style>{'.splash{display:none !important}'}</style>
        </noscript>
      </body>
    </html>
  )
}