// La página de cada persona. Aquí se pone lo que enseña X al compartirla: el título, el texto y la foto de esa persona
import { cache } from 'react'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { Persona } from '../../../../../componentes/juego/Persona.jsx'
import { deDonde, dePersona } from '../../../../../lib/juego/cabecera.js'
import { en } from '../../../../../lib/juego/config.js'

const lee = cache(async params => dePersona((await params).u, deDonde(await headers()))) // la piden la cabeza y la página, y se lee una vez

export async function generateMetadata({ params }) {
  const p = await lee(params); if (!p) return {}
  return {
    title: p.titulo, description: p.descripcion,
    openGraph: { title: p.titulo, description: p.descripcion, images: p.imagen }, twitter: { card: 'summary' },
  }
}
export const viewport = { themeColor: '#e3f3ea' }

export default async function Pagina({ params }) {
  const p = await lee(params); if (!p) redirect(en())
  return <Persona de={p.a} cargo={p.cargo} porque={p.porque} />
}
