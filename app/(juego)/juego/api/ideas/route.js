// El buzón de ideas para la web. Puede escribir cualquiera, sin empadronarse, y solo lo lee la moderación.
import { CONFIG } from '../../../../../lib/juego/config.js'
import { esMod, esSuyo, limpia, vecino } from '../../../../../lib/juego/pais.js'
import { admite, atiende, leeCuerpo, no, si, urna } from '../../../../../lib/juego/urna.js'

async function modera(pet, datos) {
  if (!esMod(await vecino(pet, datos, 'moderacion', 500))) return no(403, 'El buzón solo lo abre la moderación.')
  if (datos.borra) await urna.borra('ideas', datos.borra)
  const [todas, padron] = await Promise.all([urna.todas('ideas'), urna.todas('padron')]), juraron = new Set(padron.filter(v => v.j && v.n).map(v => v.n))
  return si({ ideas: todas.sort((a, b) => b.id - a.id).map(({ n, ...i }) => ({ ...i, ok: juraron.has(n) })) }) // ok: la arroba es suya seguro
}

export const GET = () => no(405, 'Las ideas se mandan con POST.')
export const POST = atiende(async pet => {
  const datos = await leeCuerpo(pet), { idea, signo, de } = datos; if (datos.lee || datos.borra) return modera(pet, datos)
  const { k } = await admite(pet, datos, 'ideas', CONFIG.ideas.maximo)
  const x = String(idea ?? '').replace(/\r\n?/g, '\n').replace(/[\0-\x09\x0b-\x1f\x7f]/g, ' ').replace(/\n{3,}/g, '\n\n').trim()
  if (!x) return no(400, 'Escribe algo antes de echarlo al buzón.')
  if (x.length > CONFIG.ideas.largo) return no(400, `Es demasiado larga. Caben ${CONFIG.ideas.largo} caracteres.`)
  const a = limpia(de); if (de && !a) return no(400, 'Esa arroba no vale. Corrígela o déjala en blanco.')
  const v = a && await urna.lee('padron', a.toLowerCase()), id = await urna.siguiente('ideas')
  await urna.guarda('ideas', id, { id, x, s: signo === '-' ? '-' : '+', t: Date.now(), ...(a && { a }), ...(v && esSuyo(v, k) && { n: v.n }) }) // sin arroba no se guarda nada de quien escribe
  return si({ id })
})
