import { randomBytes } from 'node:crypto'
import { autorDe, cargosDe, delDnia, destinos } from '../../../lib/espera/cargo.js'
import { apunta, arroba, busca, marca, muestra, nombra, provincia, quita, rota, sella, situa, turno, turnoBusca, turnoSella } from '../../../lib/espera/lista.js'
import { tuitsDe } from '../../../lib/espera/tuits.js'

export const maxDuration = 120 // buscar los tuits de alguien puede tardar

// La sesión: tu arroba y la clave de este navegador, en una cookie que la página no puede leer. Dura 400 días, lo máximo, y se renueva en cada visita
const abre = (a, clave, pet) => `sesion=${a}.${clave}; Path=/api; Max-Age=${clave ? 34560000 : 0}; HttpOnly; SameSite=Lax${/^(localhost|127\.)/.test(pet.headers.get('host')) ? '' : '; Secure'}`
const sesion = pet => { const [, a, clave] = /(?:^|;\s*)sesion=(\w{1,15})\.([0-9a-f]{32})(?:;|$)/.exec(pet.headers.get('cookie') ?? '') ?? []; return { a, clave } }
const json = (c, o, cookie) => Response.json(o, { status: c, headers: { 'cache-control': 'no-store', ...(cookie && { 'set-cookie': cookie }) } })
const atiende = f => async pet => {
  const o = pet.headers.get('origin')
  if (!o || new URL(o).host !== pet.headers.get('host')) return json(403, { error: 'origen' })
  const d = await pet.json().catch(() => null), a = arroba(d?.arroba); if (!a) return json(400, { error: 'arroba' })
  const s = sesion(pet), clave = /^[0-9a-f]{32}$/.test(d.clave) ? d.clave : s.a?.toLowerCase() === a.toLowerCase() ? s.clave : undefined // quien se apuntó antes de que hubiera cookie la manda en d
  try { return await f(a, d, pet, clave) } catch (e) { console.error(e); return json(500, { error: 'guardar' }) }
}

// Quién eres, al volver
export async function GET(pet) {
  const { a, clave } = sesion(pet); if (!a) return json(200, {})
  try { const g = await busca(a, clave); return g ? json(200, g, abre(g.a, clave, pet)) : json(404, { error: 'fuera' }, abre('', '', pet)) } catch (e) { console.error(e); return json(500, { error: 'guardar' }) }
}
export const POST = atiende(async (a, d, pet, clave = randomBytes(16).toString('hex')) => {
  const p = provincia(d.provincia); if (d.provincia !== undefined && !p) return json(400, { error: 'provincia' })
  const { clave: _, igual, ...r } = await apunta(a, pet.headers.get('x-real-ip') ?? 'local', p, clave)
  return r.tope ? json(429, { error: 'tope' }) : json(200, r, abre(r.a, clave, pet))
})
// Quien ya está en la lista. Según lo que llegue: sella el DNIA, pone la provincia, le saca o le quita del mapa, busca sus tuits, lee el del enlace, pasa a la siguiente propuesta o solo dice cómo está
export const PUT = atiende(async (a, d, pet, clave) => {
  const g = await busca(a, clave), ip = pet.headers.get('x-real-ip') ?? 'local', no = dice => json(400, { error: 'tuit', dice }); if (!g) return json(404, { error: 'fuera' }, abre('', '', pet))
  const { a: suya, ...tiene } = g, da = ({ igual, ...r }) => r.k ? json(200, r) : json(502, { error: 'cargo' }), hecho = ({ a: _, igual, ...r }) => r.fuera ? json(403, { error: 'clave' }) : json(200, r)
  if (d.sella !== undefined) {
    if (!clave) return json(403, { error: 'clave' })
    if (!(await turnoSella(ip)).bien) return json(429, { error: 'tope' })
    const t = await autorDe(d.sella); if (t.error) return no(t.error)
    if (t.autor.toLowerCase() !== a.toLowerCase()) return no(`Ese tuit es de @${t.autor}, no de @${suya}.`)
    const l = await destinos(t.html); if (!l) return no('X no responde. Inténtalo dentro de un minuto.')
    const v = l.map(u => { try { const { pathname, searchParams } = new URL(u); return pathname === g.ver.split('?')[0] && searchParams.get('v') } catch { return false } }).filter(Boolean)
    if (!v.length) return no('A ese tuit le falta el enlace de tu DNIA. Publícalo con «Contarlo en X», sin borrar el enlace.')
    if (!v.some(x => x.slice(4) === marca(a, clave) || (!g.ya && x.length === 4))) return no('Ese tuit no lo escribiste desde este navegador. Pulsa «Contarlo en X», publícalo y pega el enlace del nuevo.') // sin marca van los de antes de que la hubiera
    const r = await sella(a, clave, t.id); return r.viejo ? no('Ese tuit ya no vale. Publica otro con «Contarlo en X».') : hecho(r)
  }
  if (d.provincia !== undefined) { const p = provincia(d.provincia); return p ? hecho(await situa(a, String(clave), p)) : json(400, { error: 'provincia' }) }
  if (typeof d.mapa === 'boolean') return hecho(await muestra(a, String(clave), d.mapa))
  if (d.otro) return da(await rota(a, clave))
  if (d.busca) {
    if (!(await turnoBusca(a, clave, ip)).bien) return json(200, { ...tiene, busca: false })
    const l = await tuitsDe(suya); return l ? da(await nombra(a, await cargosDe(l), clave)) : json(200, { ...tiene, busca: false })
  }
  if (!d.enlace || (g.k && g.quedan < 1)) return json(200, tiene, clave && abre(suya, clave, pet))
  const t = await autorDe(d.enlace); if (t.error) return no(t.error)
  if (t.autor.toLowerCase() !== a.toLowerCase()) return no(`Ese tuit es de @${t.autor}, no de @${suya}.`)
  if (!/\p{L}{2}/u.test(t.texto)) return no('Ahí no hay texto que leer. Prueba con otro tuit.')
  if (delDnia(t.texto)) return no('Ese es el del DNIA, que es igual para todo el mundo. Prueba con otro.')
  if (!(await turno(ip)).bien) return json(429, { error: 'tope' })
  return da(await nombra(a, await cargosDe({ tuits: [t.texto] }), clave))
})
// Con sal, solo se cierra la sesión en este navegador
export const DELETE = atiende(async (a, d, pet, clave) => {
  const quitada = !d.sal && !!clave && (await quita(a, clave)).quitada
  return json(200, { quitada }, (quitada || d.sal) && abre('', '', pet))
})
