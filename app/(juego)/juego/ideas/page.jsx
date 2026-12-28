import { Ideas } from '../../../../componentes/juego/Ideas.jsx'
import { imagen } from '../../../../lib/juego/config.js'

const title = 'Buzón de ideas del Simcluster', description = 'Cuenta qué añadirías o qué quitarías de la República del Simcluster.'
export const metadata = { title, description, openGraph: { title, description, images: imagen('og.png') } }

export default function Pagina() { return <Ideas /> }
