// Lo que una persona hace sobre sí misma: confirmar su arroba con un tuit, y desde entonces elegir provincia, cargo y forma, prometer algo o retirarse.
import { autorDe } from '../../../../../lib/juego/jura.js'
import { arrasa, codigo, confirma, esMod, esProvincia, ficha, frase, limpia, sinAutovoto, vecino } from '../../../../../lib/juego/pais.js'
import { admite, atiende, leeCuerpo, no, si, urna } from '../../../../../lib/juego/urna.js'

// La ficha con lo que ha elegido, o el motivo por el que no vale
function elige(v, { provincia, g, cual, promesa }) {
  const r = { ...v }
  if (provincia) { if (!esProvincia(provincia)) return 'Elige una provincia.'; r.p = provincia }
  if (g !== undefined) { if (!['a', 'o', ''].includes(g)) return 'Elige una de las tres formas.'; if (g) r.g = g; else delete r.g }
  if (cual !== undefined) { if (!Number.isInteger(cual) || !v.cargos?.[cual]) return 'Ese cargo no te lo han propuesto.'; r.cual = cual }
  if (promesa !== undefined) { const f = promesa ? frase(promesa, 90) : 0; if (f === null) return 'En 90 caracteres y sin enlaces.'; if (f) r.f = f; else delete r.f }
  return r
}

// De quien se retira solo queda lo justo para no volver a leerle ni nominarle
async function retira({ n, a, t, k, o, j }) {
  await urna.guarda('padron', a.toLowerCase(), { n, a, t, k, o, j, fuera: 1 }); await arrasa({ n, a })
  return si({ baja: true })
}

async function modera(pet, datos) {
  if (!esMod(await vecino(pet, datos, 'moderacion', 500))) return no(403, 'Eso solo lo hace la moderación.')
  const id = limpia(datos.quita)?.toLowerCase(), v = id && await urna.lee('padron', id); if (!v) return no(404, 'No hay nadie con esa arroba.')
  await urna.guarda('padron', id, { n: v.n, a: v.a, t: v.t, v: 1 }); await arrasa(v)
  return si({ quitada: v.a })
}

// Quien ya ha confirmado su arroba en este navegador
async function cambia(pet, datos) {
  const yo = await vecino(pet, datos, 'padron', 60); if (datos.retira) return retira(yo)
  const v = elige(yo, datos); if (typeof v === 'string') return no(400, v)
  await urna.guarda('padron', yo.a.toLowerCase(), v)
  return si(ficha(v, yo.k))
}

// El tuit tiene que ser de esa arroba y llevar el número que solo sale en este navegador. Con él se tiene escaño, o se retira quien no quiere salir.
async function sella(pet, datos) {
  const { url } = datos, a = limpia(datos.arroba); if (!a) return no(400, 'Escribe tu arroba de X. Solo letras, números y guion bajo, hasta 15.')
  const { k } = await admite(pet, datos, 'padron', 60)
  const id = a.toLowerCase(), previa = await urna.lee('padron', id); if (previa?.v) return no(403, 'La moderación ha quitado esta cuenta del padrón.')
  if (!process.env.JURA_DE_PEGA) {
    const t = await autorDe(url); if (t.error) return no(400, t.error)
    if (t.autor.toLowerCase() !== id) return no(400, `Ese tuit es de @${t.autor}, no de @${a}.`)
    if (!t.html.includes(codigo(a, k))) return no(400, `Al tuit le falta tu número de DNIA, ${codigo(a, k)}. Publícalo con el botón, sin borrarlo.`)
  }
  const suya = { ...confirma(previa ?? { a, t: Date.now() }, k), x: String(url).match(/status\/(\d+)/)?.[1] }
  if (datos.retira) return retira(suya)
  let v = suya; for (const q of ['provincia', 'g', 'cual']) { const r = elige(v, { [q]: datos[q] }); if (typeof r === 'object') v = r } // el tuit ya está puesto: si algo no vale, se deja como estaba
  v.n ??= await urna.siguiente('padron')
  await urna.guarda('padron', id, v); await sinAutovoto(k, id)
  return si(ficha(v, k))
}

export const GET = () => no(405, 'El padrón se rellena con POST.')
export const POST = atiende(async pet => {
  const datos = await leeCuerpo(pet)
  return datos.quita ? modera(pet, datos) : datos.url === undefined ? cambia(pet, datos) : sella(pet, datos)
})
