// El almacén del juego: lo que ha dicho el servidor del país y lo que tu navegador guarda de ti. Los componentes lo leen con usaJuego() y lo cambian con las funciones de aquí.
// Qué sale de esos datos (quién va para qué, qué cargo tiene cada cual…) está en lib/juego/vista.js
import { useEffect } from 'react'
import { en } from '../../lib/juego/config.js'
import { TUYO, mira } from '../../lib/juego/vista.js'
import { misma } from '../../lib/juego/textos.js'
import { avisa, sacaDnia } from './avisos.js'
import { cajon } from './cajon.js'

const LLAVE = 'simcluster-1', COPIA = 'simcluster-pais-14' // la copia es lo último que dijo el servidor: se pinta mientras contesta
const lee = k => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }
const escribe = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* sin almacenamiento se puede seguir */ } }

let datos = {} // lo que recibe mira(): { servidor, tuyo, recientes, listo, cerrado }
const vista = cajon(mira({}, 0)) // lo inicial no puede depender de la hora: es lo que se pinta en el servidor
const pon = cambios => { datos = { ...datos, ...cambios }; vista.pon(mira(datos)) }
const tuyo = () => datos.tuyo
const guarda = cambios => { pon({ tuyo: { ...tuyo(), ...cambios } }); escribe(LLAVE, tuyo()) }

if (typeof window !== 'undefined') {
  const g = lee(LLAVE) ?? {}
  pon({ servidor: lee(COPIA) ?? {}, recientes: {}, tuyo: { ...TUYO, ...g, dnia: { ...TUYO.dnia, ...g.dnia }, soy: g.soy ?? g.yo?.a ?? '', clave: g.clave ?? crypto.randomUUID() } })
  escribe(LLAVE, tuyo())
}

export const usaJuego = vista.usa
export const ahora = vista.lee // lo mismo, para usarlo fuera de un componente o después de esperar a algo

// ---------- El servidor
export async function pide(ruta, cuerpo) {
  let r
  try {
    r = await fetch(en(ruta), !cuerpo ? { cache: 'no-store' } : {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ arroba: tuyo().yo?.a, ...cuerpo, clave: tuyo().clave }),
    })
  } catch { throw new Error('No hay conexión. Inténtalo otra vez.') }
  const j = await r.json().catch(() => ({ error: 'El servidor no responde. Inténtalo más tarde.' }))
  if (!r.ok) throw Object.assign(new Error(j.error), j)
  return j
}
// Envía algo en tu nombre. Si este navegador no ha confirmado quién eres, te lleva a ello
export async function haz(ruta, cuerpo) {
  if (datos.cerrado) { avisa(datos.cerrado); return null }
  if (!tuyo().yo?.j) return sacaDnia()
  try { return await pide(ruta, cuerpo) } catch (e) {
    if (e.falta) { guarda({ yo: { ...tuyo().yo, j: 0 } }); return sacaDnia() }
    avisa(e.message); return null
  }
}

let fresco = 0 // cuándo has cambiado algo tuyo. Justo después se salta la copia del CDN
export async function refresca() {
  try {
    const servidor = await pide('/api/estado' + (Date.now() - fresco < 4e4 ? `?t=${Date.now()}` : '')), t = Date.now(); escribe(COPIA, servidor)
    let { yo, soy } = tuyo(); const v = yo && servidor.gente.find(([, a]) => misma(a, yo.a))
    if (v) yo = { ...yo, n: v[0], visto: t }
    else if (yo?.j && t - (yo.visto ?? 0) > 6e4) { yo = null; soy = '' } // te has retirado en otro sitio o te han quitado
    const recientes = Object.fromEntries(Object.entries(datos.recientes).filter(([, r]) => t - r.t <= 4e4)) // a los 40 segundos ya las sirve todo el mundo
    datos = { ...datos, servidor, recientes, listo: true, cerrado: '' }; guarda({ yo, soy })
  } catch (e) { if (!datos.listo) pon({ servidor: {}, cerrado: e.message }) }
}
// Mientras miras la página, el país sigue: se pregunta cada 12 segundos y, la noche del 31, cada pocos
export function usaPulso(contando = 4) {
  useEffect(() => {
    let ultima = Date.now()
    const t = setInterval(() => {
      const { abierto, hayGobierno, cierra, k } = ahora(), h = Date.now()
      if (abierto !== (h < cierra && k === undefined)) pon({}) // acaban de dar las ocho
      if (!document.hidden && h - ultima >= (abierto || hayGobierno ? 12 : contando) * 1000) { ultima = h; refresca() }
    }, 1000)
    return () => clearInterval(t)
  }, [contando])
}

// ---------- Dar un ministerio. Se ve al momento y, si el servidor dice que no, se deshace
const reciente = (id, r) => { const { [id]: _, ...resto } = datos.recientes; return { recientes: r ? { ...resto, [id]: { ...r, t: Date.now() } } : resto } }
const conVoto = (id, voto) => { const { [id]: _, ...votos } = tuyo().votos; return { votos: voto ? { ...votos, [id]: voto } : votos } }
export async function nombra(a, c) {
  const id = a.toLowerCase(), antes = tuyo().votos[id], previa = datos.recientes[id], votos = { ...ahora().votosA(a) }, { [id]: _, ...paso } = tuyo().paso
  if (antes) votos[antes[0]] = Math.max(0, (votos[antes[0]] ?? 1) - 1)
  votos[c] = (votos[c] ?? 0) + 1
  datos = { ...datos, ...reciente(id, { a, votos }) }; guarda({ ...conVoto(id, [c, Date.now(), a]), paso })
  try {
    const r = await pide('/api/votos', { a, c }); datos = { ...datos, ...reciente(id, r) }
    guarda(conVoto(id, [c, Date.now(), r.a])); return r
  } catch (e) {
    datos = { ...datos, ...reciente(id, previa) }; guarda(conVoto(id, antes)); avisa(e.message); return null
  }
}
export const pasaDe = a => guarda({ paso: { ...tuyo().paso, [a.toLowerCase()]: 1 } })
export const recupera = () => guarda({ paso: {} })
export const usaHechos = () => vista.usa(j => j.gente.filter(g => j.miVoto(g.a)).length) // a cuánta gente le has dado ya un ministerio

// ---------- Quién eres. Escribes tu arroba, en /dnia se mira qué cargo te toca y el tuit que publicas confirma que la cuenta es tuya
const olvida = () => { try { sessionStorage.clear() } catch { /* nada que borrar */ } }
// Con una carga completa, para que no quede nada de la persona anterior
export function miraA(a) { olvida(); guarda({ yo: null, soy: a, dnia: { ...tuyo().dnia, arroba: a, nombre: '' } }); location.assign(en('/dnia')) }
// Este navegador deja de saber quién eres. Tu DNIA, tu cargo y tus votos siguen donde están
export function sal() { olvida(); guarda({ yo: null, soy: '', dnia: { ...tuyo().dnia, arroba: '', nombre: '' } }); location.assign(en()) }

export function adoptaFicha(v) {
  guarda({ yo: { ...v, visto: Date.now() }, soy: v.a, dnia: { ...tuyo().dnia, arroba: v.a, ...(v.p && { provincia: v.p }) }, ...conVoto(v.a.toLowerCase()) })
  return v
}
// Lo que cambias de tu ficha. Hasta que confirmas la arroba se queda en tu navegador, y se manda con el tuit
export async function apunta(cambios) {
  const { yo } = tuyo()
  if (!yo?.j) { const { provincia, ...d } = cambios; return adoptaFicha({ ...yo, ...d, ...(provincia && { p: provincia }) }) }
  const v = adoptaFicha(await pide('/api/padron', cambios)); fresco = Date.now(); await refresca(); return v
}
// Con el enlace del tuit se comprueba que la cuenta es tuya
export async function confirma(url) {
  const { g, cual, cargos, p } = tuyo().yo
  const v = adoptaFicha(await pide('/api/padron', { url, g, ...(cargos && { cual }), ...(p && { provincia: p }) })); fresco = Date.now(); await refresca(); return v
}

// ---------- Lo demás que se guarda en tu navegador
export const cambiaDnia = cambios => guarda({ dnia: { ...tuyo().dnia, ...cambios } })
export const apuntaNombre = (p, id) => guarda({ nombres: { ...tuyo().nombres, [p]: id } })
export const guardaIdea = idea => guarda({ idea })
export const olvidaArroba = () => guarda({ soy: '' })
export const quiereVivirEn = va => guarda({ va })
