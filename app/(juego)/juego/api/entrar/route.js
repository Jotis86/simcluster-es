// Sacarse el DNIA. Dos pasos por la misma puerta: con la arroba se leen en X el perfil y los últimos tuits, y con esos tuits sale el cargo.
// Si no se han podido leer, por ejemplo porque se ha gastado el presupuesto, la persona pega enlaces de tuits suyos y se leen esos, que son gratis.
// Aquí nadie demuestra quién es. Eso llega con el tuit, en api/padron, y hasta entonces lo que salga solo se ve en su página.
import { CONFIG } from '../../../../../lib/juego/config.js'
import { provisional } from '../../../../../lib/juego/datos.js'
import { cargosPara, propios } from '../../../../../lib/juego/cargo.js'
import { existe } from '../../../../../lib/juego/jura.js'
import { ficha, limpia } from '../../../../../lib/juego/pais.js'
import { firma, hayX, provinciaDe, x } from '../../../../../lib/juego/x.js'
import { admite, atiende, leeCuerpo, no, si, urna } from '../../../../../lib/juego/urna.js'

export const maxDuration = 60 // leer los tuits y escribir el cargo puede tardar

const { tuits: CUANTOS, conexion, enlaces: MAXIMO } = CONFIG.lectura
const sello = (id, l) => firma(JSON.stringify([id, l.bio, l.tuits, l.t]))
const paraLeer = (id, bio, textos) => {
  const l = { bio: bio.slice(0, 300), tuits: textos.map(t => String(t).slice(0, 600)), t: Date.now() }
  return { ...l, firma: sello(id, l) }
}

// Lo que dicen los tuits de esos enlaces, si todos son de esa arroba: { a, nombre, textos }
async function pegados(a, enlaces) {
  const l = (Array.isArray(enlaces) ? enlaces.slice(0, MAXIMO) : []).map((e, i) => [i, String(e ?? '').trim()]).filter(([, e]) => e)
  if (!l.length) throw no(400, 'Pega el enlace de un tuit tuyo. Empieza por https://x.com/')
  const t = await Promise.all(l.map(([, e]) => x.tuit(e))), cual = i => l.length > 1 ? `Enlace ${l[i][0] + 1}. ` : ''
  for (const [i, { error, autor }] of t.entries()) {
    if (error) throw no(400, cual(i) + error)
    if (autor.toLowerCase() !== a.toLowerCase()) throw no(400, `${cual(i)}Ese tuit es de @${autor}, no de @${a}.`)
  }
  const textos = [...new Map(t.map(q => [q.id, q.texto])).values()].filter(Boolean)
  if (!textos.length) throw no(400, 'Ahí no hay texto que leer. Pega un tuit en el que hayas escrito algo.')
  return { a: t[0].autor, nombre: t[0].nombre, textos }
}

export const GET = () => no(405, 'Se entra con POST.')
export const POST = atiende(async pet => {
  const datos = await leeCuerpo(pet), { lectura, enlaces, leer = true } = datos
  const a = limpia(datos.arroba); if (!a) return no(400, 'Escribe tu arroba de X. Solo letras, números y guion bajo, hasta 15.')
  const { k, ip } = await admite(pet, datos, 'entrar', 1000)
  const id = a.toLowerCase(), previa = await urna.lee('padron', id); if (previa?.v) return no(403, 'La moderación ha quitado esta cuenta del padrón.')
  if (!leer) return si(ficha(previa ?? { a }, k)) // quien se quiere retirar no necesita que le lean nada
  if (previa?.fuera) return si(ficha(previa, k, { sin: 'fuera' })) // y a quien se retiró no se le lee hasta que vuelve con un tuit

  // Mientras X contesta, a esa persona le pueden haber votado. Se parte de lo que haya guardado en ese momento.
  const apunta = async cambios => {
    const v = { ...(await urna.lee('padron', id) ?? previa ?? { a, m: 1, t: Date.now() }), ...cambios }
    if (!v.fuera && !v.v) await urna.guarda('padron', id, v)
    return v
  }

  if (lectura) {
    if (previa?.cargos) return si(ficha(previa, k))
    // Los tuits los trae el navegador, que los acaba de recibir de aquí mismo. La firma dice que nadie los ha tocado.
    if (!Array.isArray(lectura.tuits) || sello(id, lectura) !== lectura.firma || Date.now() - lectura.t > 36e5) return no(400, 'Escribe otra vez tu arroba para que leamos tus tuits.')
    if (!await urna.turno(`cargo:${id}`, 40)) return no(409, 'Ya los estamos leyendo. Recarga en unos segundos.')
    const cargos = await cargosPara(a, lectura)
    return si(ficha(await apunta({ cargos: cargos.map(c => c.slice(0, 2)), cual: 0, ct: Date.now() }), k, { de: cargos.map(c => c[2]) }))
  }
  if (previa?.cargos) return si(ficha(previa, k, { lectura: null, sin: '' })) // los tuits se leen una vez por persona
  if (enlaces) {
    const r = await pegados(a, enlaces)
    const v = await apunta({ a: r.a, ...(!previa?.nom && r.nombre && { nom: r.nombre.slice(0, 40) }) })
    return si(ficha(v, k, { lectura: paraLeer(id, '', r.textos), sin: '' }))
  }

  // sin: por qué no se han leído. clave: la web no tiene clave de X. cupo: se ha acabado el presupuesto. fallo: X no contesta. privada: nunca se leen
  let v = previa ?? { a, m: 1, t: Date.now() }, l = null, sin = '', p
  const falla = (que, e) => { console.error(`Leer ${que}:`, e.message); sin = e.sinSaldo ? 'cupo' : 'fallo' }
  if (!hayX()) sin = 'clave'
  else if (await urna.intentos(`lee:${id}`) > 3 || await urna.intentos(`lee:${ip}`) > conexion) sin = 'cupo'
  else try { p = await x.perfil(a) } catch (e) { falla('el perfil', e) }
  if (p === null || (!p && !previa && !await existe(a))) return no(404, `En X no encontramos la cuenta @${a}. Mira si está bien escrita.`)
  if (p) {
    if (p.privada) sin = 'privada'
    else try { l = paraLeer(id, p.bio, propios(await x.tuits(p, CUANTOS))) } catch (e) { falla('los tuits', e) }
    v = await apunta({
      a: limpia(p.a) ?? a, nom: p.nombre.slice(0, 40), p: previa?.p || provinciaDe(p.lugar),
      ...(p.privada && { cargos: [[provisional(a), 'Por tener el candado echado y no dejar leer nada']], cual: 0, ct: Date.now() }),
    })
    const foto = await x.foto(p.foto).catch(() => null); if (foto) await urna.guarda('fotos', id, { t: Date.now(), ...foto })
  }
  return si(ficha(v, k, { lectura: l, sin }))
})
