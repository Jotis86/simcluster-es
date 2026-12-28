import { Avisos } from '../../componentes/juego/Avisos.jsx'
import { letras } from '../../componentes/letras.js'
import { imagen } from '../../lib/juego/config.js'
import { WEB } from '../../lib/espera/web.js'
import './estilos.css'

const titulo = 'República del Simcluster', descripcion = 'Sale la cara de alguien de tech e IA de España y le das un ministerio. El 31 de diciembre hay Gobierno.'
export const metadata = {
  metadataBase: new URL(WEB), title: titulo, description: descripcion,
  openGraph: { title: titulo, description: descripcion, images: imagen('og.png') }, twitter: { card: 'summary_large_image' },
  icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' } },
}
export const viewport = { themeColor: '#0b5a3c' }

export default function Raiz({ children }) {
  return (
    <html lang="es" className={letras} data-scroll-behavior="smooth">
      <body>{children}<Avisos /></body>
    </html>
  )
}
