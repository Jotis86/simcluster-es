import { notFound } from 'next/navigation'
import { Imagenes } from '../../../../componentes/juego/Imagenes.jsx'

export const metadata = { title: 'Imágenes del juego', robots: { index: false } }

export default function Pagina() {
  if (process.env.NODE_ENV !== 'development') notFound()
  return <Imagenes />
}
