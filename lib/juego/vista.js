// Cómo está todo en un momento dado: el país, según lo último que ha dicho el servidor, y tú, según lo que guarda tu navegador.
// No toca nada de fuera: con los mismos datos sale siempre lo mismo. El que guarda y cambia los datos es componentes/juego/almacen.js
import { CARGOS, PROVINCIAS, forma, ministra, provisional } from './datos.js'
import { clasifica, favorito, reparte, suma } from './recuento.js'
import { cuantos, misma, num } from './textos.js'
import { LEGISLATURA, cierre } from './tiempo.js'

// Lo que se guarda en tu navegador
export const TUYO = {
  dnia: { arroba: '', nombre: '', provincia: '44', firma: 'LGTM' },
  soy: '', // la arroba que has escrito. Al llegar a /dnia se mira qué cargo le toca
  va: '', // la provincia en que has pulsado «Empadronarme aquí» antes de tener DNIA
  yo: null, // tu ficha: { n, a, nombre, p, j, f, cargos, cual, g, codigo, mod }. Sin j falta confirmarla con el tuit, y lo que elijas se queda aquí
  votos: {}, // qué ministerio le has dado a cada cual: { arroba en minúsculas: [cargo, cuándo, arroba] }
  paso: {}, // a quién has dejado pasar
  nombres: {}, // qué nombre has votado en cada provincia
  idea: '', // la idea para la web a medio escribir
  clave: '',
}
// Lo que contesta api/estado, antes de que conteste
const PAIS = { gente: [], nombres: {}, votos: {}, votan: 0, total: 0, novedades: [], k: undefined, gobierno: null, lee: undefined, demo: false }

// Las provincias con los nombres que ha votado la gente: { código: [nombre, frase, rótulo del mapa partido con |, quién lo propuso] }
const parte = s => {
  if (s.length < 11 || !s.includes(' ')) return s
  const h = [...s.matchAll(/ /g)].map(m => m.index).sort((a, b) => Math.abs(a - s.length / 2) - Math.abs(b - s.length / 2))[0]
  return s.slice(0, h) + '|' + s.slice(h + 1)
}
let ultimas = ['{}', PROVINCIAS] // mientras no cambie ningún nombre, es el mismo objeto
function conNombres(nombres) {
  const k = JSON.stringify(nombres)
  if (k !== ultimas[0]) ultimas = [k, Object.fromEntries(Object.entries(PROVINCIAS).map(([p, v]) => { const q = nombres[p]; return [p, q ? [q.x, '', parte(q.x), q.n] : v] }))]
  return ultimas[1]
}

const deFicha = y => ({ p: y.p, c: y.cargos?.[y.cual][0], g: y.g })
// La gente: [{ n: escaño, a: arroba, p: provincia o 0, j: ha confirmado, f: lo que promete, c: el cargo que sale de sus tuits, g: Directora ('a') o Director ('o') }…]
// Tú sales con lo último que has elegido y lo que acabas de votar se ve al momento, aunque el servidor aún sirva la copia anterior.
function laGente(pais, yo, recientes) {
  const l = pais.gente.map(([n, a, p, j, f, c, g]) => ({ n, a, p, j, f, c, g }))
  if (yo) {
    const i = l.findIndex(v => misma(v.a, yo.a)), v = l[i], suyo = deFicha(yo)
    if (v) l[i] = { ...v, ...suyo, ...(yo.j ? { j: 1, f: yo.f } : { p: v.p, c: yo.cargos ? suyo.c : v.c }) }
    else if (yo.j) l.push({ n: yo.n, a: yo.a, j: 1, f: yo.f, ...suyo })
  }
  for (const { n, a } of Object.values(recientes)) if (n && !l.some(v => misma(v.a, a))) l.push({ n, a, p: 0, j: 0, f: 0 })
  return l
}

// servidor: lo que contesta api/estado. tuyo: como TUYO. recientes: tus últimos votos, { arroba en minúsculas: { a, n, votos, t } }
// listo: ya ha contestado el servidor. cerrado: por qué no se puede entrar, si no se puede
export function mira({ servidor = {}, tuyo = TUYO, recientes = {}, listo = false, cerrado = '' } = {}, t = Date.now()) {
  const pais = { ...PAIS, cierra: cierre(), ...servidor }, { yo } = tuyo, provincias = conNombres(pais.nombres)
  const abierto = t < pais.cierra && pais.k === undefined, hayGobierno = pais.k >= 1
  const frescos = abierto ? recientes : {}, gente = laGente(pais, yo, frescos)
  const votos = { ...pais.votos, ...Object.fromEntries(Object.entries(frescos).map(([id, r]) => [id, r.votos])) } // { arroba en minúsculas: { cargo: votos } }
  const porArroba = new Map(gente.map(g => [g.a.toLowerCase(), g])), porNumero = new Map(gente.map(g => [g.n, g]))

  const persona = a => porArroba.get(a.toLowerCase()), soyYo = a => misma(a, yo?.a), votosA = a => votos[a.toLowerCase()] ?? {}
  let gobierno; const gobiernoAhora = () => gobierno ??= pais.gobierno ?? reparte(clasifica(gente, votos)) // si se cerrara ya
  const suCargo = a => { const g = gobiernoAhora(); return Object.keys(g).find(c => misma(g[c][0], a)) }

  // Lo que es cada persona ahora mismo. El cargo sale de sus tuits y el ministerio se lo da la gente: manda el primero hasta que hay Gobierno.
  // { c: ministerio para el que va o que tiene, votos: con cuántos va, propio: si lo que manda es el cargo de sus tuits, titulo: lo que es, con la forma que haya elegido, neutro: el mismo sin elegir, frase: el ministerio dicho en una frase, si va de ministerio, dice: de dónde sale }
  // pagina: { cargo, porque }, lo que trae del servidor la página de cada persona. Hace falta para quien ha mirado qué le toca y aún no tiene escaño, que no está en el padrón
  function puesto(a, pagina) {
    const v = votosA(a), n = suma(v), c = hayGobierno ? suCargo(a) : favorito(v)
    const { c: suyo, g } = persona(a) ?? (soyYo(a) ? deFicha(yo) : { c: pagina?.cargo }), propio = !!suyo && !(c && hayGobierno)
    const neutro = propio ? suyo : c ? ministra(c) : provisional(a), con = c && !hayGobierno ? `${num(v[c])} de ${cuantos(n, 'voto', 'votos')}` : ''
    const porque = soyYo(a) && yo.cargos ? yo.cargos[yo.cual][1] : pagina?.porque
    return {
      c, votos: con, propio, titulo: forma(neutro, g), neutro, frase: c && !propio ? CARGOS[c][2] : '',
      dice: propio ? porque || 'Sale de sus tuits' : c ? con || `Gobierno de ${LEGISLATURA}` : 'Cargo provisional',
    }
  }

  return {
    ...pais, listo, cerrado, tuyo, yo, gente, votos, provincias, abierto, hayGobierno,
    persona, soyYo, votosA, gobiernoAhora, puesto,
    miVoto: a => tuyo.votos[a.toLowerCase()]?.[0],
    lugar: p => provincias[p][0],
    deNumero: n => porNumero.get(n)?.a, // de quién es ese escaño
    // Quien aún no tiene cargo porque no se han podido leer sus tuits. En /dnia se le piden los enlaces
    sinCargo: !!yo && !yo.cargos && !(hayGobierno && puesto(yo.a).c),
  }
}
export const provinciasPorNombre = provincias => Object.entries(provincias).map(([id, [n]]) => [id, n]).sort((a, b) => a[1].localeCompare(b[1], 'es', { numeric: true }))
