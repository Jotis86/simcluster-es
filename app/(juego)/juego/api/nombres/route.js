// Los nombres de las provincias: propone y vota cualquiera que haya confirmado su arroba. El ganador cambia el mapa y los DNIA.
import { PROVINCIAS } from '../../../../../lib/juego/datos.js'
import { esMod, esProvincia, nombres, vecino } from '../../../../../lib/juego/pais.js'
import { atiende, cache, leeCuerpo, no, si, urna } from '../../../../../lib/juego/urna.js'

const CERRADO = 'El registro de nombres todavía no está abierto.'
const todos = async () => nombres(await urna.todas('nombres'), await urna.todas('votos-nombres'))
const plano = s => s.normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase()

export const GET = atiende(async () => urna ? si(await todos(), cache()) : no(503, CERRADO))
export const POST = atiende(async pet => {
  if (!urna) return no(503, CERRADO)
  const datos = await leeCuerpo(pet), { provincia: p, propone, vota, quita } = datos, yo = await vecino(pet, datos, 'nombres', 300)
  if (!esProvincia(p)) return no(400, 'Esa provincia no existe.')
  const suyos = (await urna.todas('nombres')).filter(q => q.p === p), llave = `${p}:${yo.n}`

  if (propone !== undefined) {
    const x = String(propone).replace(/\s+/g, ' ').trim()
    if (!/^[\p{L}\p{N}][\p{L}\p{N} .:/_'’#+-]{1,19}$/u.test(x)) return no(400, 'El nombre tiene que tener entre 2 y 20 letras o números.')
    if (suyos.some(q => q.n === yo.n)) return no(409, 'Ya has propuesto un nombre para esta provincia. Retíralo si quieres proponer otro.')
    if (plano(PROVINCIAS[p][0]) === plano(x) || suyos.some(q => plano(q.x) === plano(x))) return no(409, 'Ese nombre ya está en la lista. Vótalo.')
    const id = await urna.siguiente('nombres'), t = Date.now()
    await urna.guarda('nombres', id, { id, p, x, n: yo.n, t }); await urna.guarda('votos-nombres', llave, { p, id, n: yo.n, t })
    return si(await todos())
  }

  const q = suyos.find(q => q.id === (quita ?? vota)); if (!q && vota !== 0) return no(404, 'Ese nombre ya no está.')
  if (quita) {
    if (q.n !== yo.n && !esMod(yo)) return no(403, 'Solo puede retirarlo quien lo propuso.')
    await urna.borra('nombres', q.id)
  } else await urna.guarda('votos-nombres', llave, { p, id: vota, n: yo.n, t: Date.now() })
  return si(await todos())
})
