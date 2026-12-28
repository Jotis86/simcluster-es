// Las reglas del país, que son pocas. Todo se calcula a partir de lo guardado, así que no hay tareas programadas.
import { CONFIG } from './config.js'
import { PROVINCIAS, TODOS } from './datos.js'
import { clasifica, corte, reparte } from './recuento.js'
import { cierre } from './tiempo.js'
import { admite, hash, no, urna } from './urna.js'

const ARROBA = /^[a-z0-9_]{1,15}$/i
export const limpia = v => { const s = String(v ?? '').trim().replace(/^@+/, ''); return ARROBA.test(s) ? s : null }
// Ficha de cada persona, en padron y por arroba en minúsculas: { n: número de escaño, a: arroba, t: alta, m: solo ha mirado qué cargo le toca y aún no tiene escaño, nom: el nombre que pone en X, p: provincia, k: hash del navegador con que confirmó, o: hashes de otros navegadores suyos, j: cuándo confirmó la arroba, x: tuit con que lo hizo, f: lo que promete, cargos: los que salen de sus tuits, [[cargo, por qué]…], g: 'a' si es Directora, 'o' si es Director, cual: con cuál se queda, ct: cuándo se los dieron, fuera: no quiere salir, v: quitada por la moderación }
export const visible = v => !!v && !v.v && !v.fuera, vale = v => visible(v) && !v.m // quien solo ha mirado tiene página, pero no sale en el país
export const esMod = v => !!v?.j && CONFIG.moderacion.some(m => m.toLowerCase() === v.a.toLowerCase())
export const esSuyo = (v, k) => v.k === k || !!v.o?.includes(k)
export const codigo = (arroba, k) => hash(`jura:${arroba.toLowerCase()}:${k}`).slice(0, 6).toUpperCase()
// Lo que ve cada cual de sí. j es si la ha confirmado este navegador: si no, puede ser cualquiera que haya escrito esa arroba.
export const ficha = (v, k, extra) => { const suya = esSuyo(v, k); return { n: v.n ?? 0, a: v.a, nombre: v.nom ?? '', p: v.p || 0, j: suya && v.j || 0, f: v.f ?? 0, cargos: v.cargos ?? null, cual: v.cual ?? 0, g: v.g ?? '', codigo: codigo(v.a, k), mod: suya && esMod(v), ...extra } }
export const suCargo = v => v.cargos?.[v.cual ?? 0]
// Con el tuit ya se sabe que esta arroba es de quien usa este navegador. Si se había retirado, vuelve.
export function confirma({ o, fuera, m, ...resto }, k) { return { ...resto, ...(esSuyo({ ...resto, o }, k) ? o && { o } : resto.j ? { o: [...(o ?? []), k].slice(-5) } : { k }), j: resto.j || Date.now() } }
export const esProvincia = p => Object.hasOwn(PROVINCIAS, p)

// La ficha de quien envía, para lo que hay que ser alguien: tiene que haber confirmado su arroba en este navegador.
export async function vecino(pet, datos, tabla, maximo) {
  const { k } = await admite(pet, datos, tabla, maximo), a = limpia(datos.arroba), yo = a && await urna.lee('padron', a.toLowerCase())
  if (yo?.v) throw no(403, 'La moderación te ha quitado del padrón.')
  if (!yo?.j || yo.fuera || !esSuyo(yo, k)) throw no(401, 'Para esto hay que confirmar tu arroba con un tuit.', { falta: 'tuit' })
  return yo
}
// Texto que escribe alguien y leen los demás: una línea, sin enlaces.
export function frase(v, max) {
  const s = String(v ?? '').replace(/\s+/g, ' ').trim()
  return !s || s.length > max || /https?:|www\.|\b[\w-]+\.(com|es|net|io|xyz|ru|org)\b/i.test(s) ? null : s
}
// Un escaño para quien no lo tiene: porque no estaba o porque solo había mirado qué cargo le toca. Si dos llegan a la vez, se queda el primero.
export async function alta(id, a, previa) {
  const { m, ...v } = previa ?? { a }, r = { ...v, n: await urna.siguiente('padron'), t: Date.now() }
  if (previa) { await urna.guarda('padron', id, r); return r }
  if (await urna.nueva('padron', id, r)) return r; const ya = await urna.lee('padron', id); return ya.m ? alta(id, a, ya) : ya
}
// La gente que el país trae de serie, en CONFIG.semillas. Entra en la primera visita.
export async function siembra(padron) {
  const estan = new Map(padron.map(v => [v.a.toLowerCase(), v]))
  for (const a of CONFIG.semillas.map(limpia).filter(Boolean)) { const id = a.toLowerCase(), v = estan.get(id); if (!v) padron.push(await alta(id, a)); else if (v.m) padron[padron.indexOf(v)] = await alta(id, a, v) }
  return padron
}
// Nombres de provincias: gana el más votado si llega al mínimo y supera a quienes quieren dejarlo como está (id 0).
export function nombres(propuestas, votos) {
  const r = {}
  for (const { id, p, x, n, t } of propuestas) (r[p] ??= { de_siempre: 0, lista: [] }).lista.push({ id, x, n, t, votos: 0 })
  for (const { p, id } of votos) { if (!r[p]) continue; if (id === 0) r[p].de_siempre++; else { const q = r[p].lista.find(l => l.id === id); if (q) q.votos++ } }
  for (const q of Object.values(r)) {
    q.lista.sort((a, b) => b.votos - a.votos || a.t - b.t)
    const [g] = q.lista; q.gana = g.votos >= CONFIG.nombres.minimo && g.votos > q.de_siempre ? g.id : 0
  }
  return r
}
// Lo público del padrón: [número, arroba, provincia o 0 (solo de quien ha confirmado la arroba), si la ha confirmado, promesa o 0, el cargo que sale de sus tuits o 0, si es Directora ('a') o Director ('o')]. Lo último solo va si hace falta.
export const publico = padron => padron.filter(vale).sort((a, b) => a.n - b.n).map(v => [v.n, v.a, v.j && v.p || 0, v.j ? 1 : 0, v.f ?? 0, ...(v.cargos || v.g ? [suCargo(v)?.[0] ?? 0] : []), ...(v.g ? [v.g] : [])])

// Los votos. Cada uno es { k: navegador, id: a quién, c: cargo, t } y hay uno por navegador y persona. Para no leerlos todos en cada visita, cuentas lleva la suma: { 'arroba:cargo': votos, '*': navegadores que han votado }.
export function porPersona(cuentas) { const r = {}; for (const [q, n] of Object.entries(cuentas)) { const [id, c] = q.split(':'); if (c && n > 0) (r[id] ??= {})[c] = n } return r }
export const votosDe = async id => { const l = await urna.varias('cuentas', TODOS.map(c => `${id}:${c}`)); return Object.fromEntries(TODOS.map((c, i) => [c, l[i]]).filter(([, n]) => n > 0)) }
// Si alguien se vota y luego resulta que es esa persona, su voto no vale
export async function sinAutovoto(k, id) { const v = await urna.lee('votos', `${k}:${id}`); if (!v) return; await urna.borra('votos', `${k}:${id}`); await urna.suma('cuentas', `${id}:${v.c}`, -1) }

// Quien se va, o a quien se quita, se lleva todo lo suyo, también lo que le han votado
export async function arrasa({ n, a }) {
  const id = a.toLowerCase(), [propuestas, ideas, votos] = await Promise.all([urna.todas('nombres'), urna.todas('ideas'), urna.recorre('votos')])
  await Promise.all([urna.borra('fotos', id), urna.borra('nombran', id), urna.borra('cuentas', ...TODOS.map(c => `${id}:${c}`)), urna.borra('votos', ...votos.filter(v => v.id === id).map(v => `${v.k}:${id}`)),
    ...(n ? [urna.borra('nombres', ...propuestas.filter(q => q.n === n).map(q => q.id)), urna.borra('votos-nombres', ...Object.keys(PROVINCIAS).map(p => `${p}:${n}`)), urna.borra('ideas', ...ideas.filter(i => i.n === n).map(i => i.id))] : [])]) // sin escaño no hay nada más suyo, y las ideas sin firmar tampoco lo llevan
}

// Al cerrar se cuentan los votos uno a uno y se levanta acta, una sola vez. De cada persona se guarda quién la nombró, en nombran: [[navegador, cargo]…].
async function acta(padron) {
  const hecha = await urna.lee('acta', 'final'); if (hecha) return hecha
  if (!await urna.turno('acta', 30)) return null // a las 20:00 llega todo el mundo: cuenta una sola visita, y si falla lo intenta otra a los 30 segundos
  const votos = await urna.recorre('votos'), de = Map.groupBy(votos, v => v.id), suman = {}
  for (const { id, c } of votos) { const q = suman[id] ??= {}; q[c] = (q[c] ?? 0) + 1 }
  const pilas = [...de]; while (pilas.length) await Promise.all(pilas.splice(0, 20).map(([id, l]) => urna.guarda('nombran', id, l.map(v => [v.k, v.c]))))
  await urna.nueva('acta', 'final', { cargos: clasifica(padron.filter(vale), suman), votos: suman, total: votos.length, votan: new Set(votos.map(v => v.k)).size }); return urna.lee('acta', 'final')
}
// Cómo está el juego: abierto, contando (k de 0 a 1) o con Gobierno. Mientras se cuenta, solo sale lo que ya se ha dicho.
export async function juego(padron, ahora = Date.now()) {
  const cierra = cierre(); if (ahora < cierra) { const cuentas = await urna.cuentas('cuentas'); return { cierra, votan: cuentas['*'] ?? 0, votos: porPersona(cuentas) } }
  const a = await acta(padron); if (!a) return { cierra, votan: 0, total: 0, k: 0, gobierno: {}, votos: {} }
  const k = Math.min(1, (ahora - cierra) / (CONFIG.escrutinio * 6e4)), estan = new Set(padron.filter(vale).map(v => v.a.toLowerCase()))
  const gobierno = reparte(Object.fromEntries(Object.entries(a.cargos).map(([c, l]) => [c, l.filter(([x]) => estan.has(x.toLowerCase()))]))) // quien se va después del cierre deja su sitio a la siguiente persona
  return { cierra, votan: a.votan, total: a.total, k, gobierno: corte(gobierno, k), votos: k < 1 ? {} : Object.fromEntries(Object.entries(a.votos).filter(([id]) => estan.has(id))) }
}
// Quién le dio cada ministerio a alguien. Solo salen con nombre quienes han confirmado su arroba.
export async function quienNombro(id) {
  if (Date.now() < cierre() + CONFIG.escrutinio * 6e4) return null
  const padron = await urna.todas('padron'); if (!await acta(padron)) return null
  const suyo = new Map(padron.filter(v => vale(v) && v.j).flatMap(v => [v.k, ...(v.o ?? [])].map(k => [k, v.a]))), r = {}
  for (const [k, c] of await urna.lee('nombran', id) ?? []) { const q = r[c] ??= { de: [], otros: 0 }, a = suyo.get(k); if (!a) q.otros++; else if (!q.de.includes(a)) q.de.push(a) }
  return r
}
