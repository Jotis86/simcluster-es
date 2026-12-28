// La foto de perfil de X de cada persona: api/foto?a=arroba. Se pide una vez a unavatar.io y se guarda, para no gastar el cupo de quien mira la web.
// Con &o=1, que es lo que pide X, si no hay foto manda la imagen de la web.
// 404: esa cuenta no tiene foto o no existe. 503: ahora no se puede, y el navegador se la pide él mismo a unavatar.io.
import { CONFIG, imagen } from '../../../../../lib/juego/config.js'
import { limpia } from '../../../../../lib/juego/pais.js'
import { atiende, urna } from '../../../../../lib/juego/urna.js'

const DIA = 864e5, { dias, tope } = CONFIG.fotos
async function pide(id) {
  const k = process.env.UNAVATAR_KEY
  try {
    const r = await fetch(`https://unavatar.io/x/${id}?fallback=false`, { headers: k ? { 'x-api-key': k } : {}, signal: AbortSignal.timeout(8000) })
    if (r.status === 404) return { d: '' }
    const m = r.headers.get('content-type')?.split(';')[0], b = r.ok && /^image\/(jpeg|png|webp)$/.test(m) && Buffer.from(await r.arrayBuffer())
    return b && b.length < 4e5 ? { m, d: b.toString('base64') } : null
  } catch { return null }
}

export const GET = atiende(async pet => {
  const q = new URL(pet.url).searchParams, id = limpia(q.get('a'))?.toLowerCase()
  const sinFoto = (c, error, guarda = 'no-store') => q.get('o') && c !== 400
    ? new Response(null, { status: 302, headers: { location: imagen('og.png'), 'cache-control': guarda } })
    : Response.json({ error }, { status: c, headers: { 'cache-control': guarda } })
  if (!id) return sinFoto(400, 'Falta la arroba.')
  if (!urna) return sinFoto(503, 'Todavía no está abierto.')

  let f = await urna.lee('fotos', id)
  if ((!f || Date.now() - f.t > (f.d ? dias : 1) * DIA) && await urna.turno(`foto:${id}`, 300) && await urna.intentos('fotos') <= tope) {
    const nueva = await pide(id); if (nueva && (nueva.d || !f?.d)) await urna.guarda('fotos', id, f = { t: Date.now(), ...nueva })
  }
  if (!f) return sinFoto(503, 'Ahora no se puede traer esa foto.')
  if (!f.d) return sinFoto(404, 'Esa cuenta no tiene foto.', 's-maxage=3600')
  return new Response(Buffer.from(f.d, 'base64'), { headers: { 'content-type': f.m, 'x-content-type-options': 'nosniff', 'cache-control': 'public, max-age=86400, s-maxage=86400' } })
})
