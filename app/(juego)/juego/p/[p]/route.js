// Lo que ve X cuando alguien comparte una provincia, /p/44. De aquí salen la imagen y el texto, y la gente pasa directa al mapa.
import { deDonde, deProvincia } from '../../../../../lib/juego/cabecera.js'

const llano = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)

export async function GET(pet, { params }) {
  const { p } = await params, { titulo, descripcion, imagen, va } = deProvincia(p, deDonde(pet.headers)), t = llano(titulo), d = llano(descripcion)
  return new Response(`<!doctype html><html lang="es"><meta charset="utf-8"><title>${t}</title><meta name="description" content="${d}"><meta property="og:title" content="${t}"><meta property="og:description" content="${d}"><meta property="og:image" content="${llano(imagen)}"><meta name="twitter:card" content="summary_large_image"><meta http-equiv="refresh" content="0;url=${va}"><a href="${va}">${t}</a></html>`, {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 's-maxage=3600' },
  })
}
