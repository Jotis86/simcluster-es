// El trámite del DNIA, de la arroba al cargo: el servidor mira tu perfil de X, el carné se rellena solo, los tuits van pasando mientras se leen y sale el cargo.
// Va fuera de los componentes porque sigue su curso aunque la página se repinte, y cada petición cuesta dinero: no se puede hacer dos veces. Lo pinta Dnia.jsx
import { adoptaFicha, ahora, cambiaDnia, olvidaArroba, apunta, pide, quiereVivirEn, refresca } from './almacen.js'
import { avisa } from './avisos.js'
import { cajon } from './cajon.js'
import { fotoDeX } from './fotos.js'
import { quieto } from './ganchos.js'

// fase: '' si no se está haciendo nada, 'dnia' mientras se busca tu cuenta y 'leyendo' mientras se leen los tuits
// nota: por qué no hay tuits que leer, como la da api/entrar. fallo: por qué no se ha podido ni empezar. tapado: lo que el carné aún no enseña
// lectura: { bio, tuits, t, firma, pegada, de }, lo que hay que leer. de: de qué tuit sale cada cargo. pasan: los tuits que se ven pasar, [{ k, texto }]
export const tramite = cajon({ fase: '', nota: '', fallo: '', tapado: null, lectura: null, pasan: [] })
const pon = cambios => tramite.pon({ ...tramite.lee(), ...cambios })
const espera = ms => new Promise(r => setTimeout(r, ms)), mio = () => ahora().yo

// La lectura se guarda en la pestaña, para no volver a pedirla si recargas a medias
const LLEVA = 'simcluster-lectura'
function apuntaLectura(lectura) {
  pon({ lectura })
  try { lectura ? sessionStorage.setItem(LLEVA, JSON.stringify(lectura)) : sessionStorage.removeItem(LLEVA) } catch { /* sin almacenamiento, si recargas se vuelven a leer */ }
}
const guardada = () => { try { return JSON.parse(sessionStorage.getItem(LLEVA)) } catch { return null } }

// Lo que contesta el servidor: tu ficha, los tuits que hay que leer y, si no los hay, por qué. Lo que hayas elegido y no hayas confirmado se queda
function recibe({ lectura, sin, ...yo }) {
  const { g, p } = mio() ?? {}; adoptaFicha(yo.j ? yo : { ...yo, g: g || yo.g, p: p || yo.p }); if (yo.nombre) cambiaDnia({ nombre: yo.nombre })
  pon({ nota: sin ?? '' }); apuntaLectura(lectura ?? null); return yo
}
// El carné se destapa poco a poco: primero la arroba, luego la foto…
async function destapa(yo) {
  if (quieto()) return pon({ tapado: null })
  for (const k of ['arroba', 'foto', 'nombre', 'numero', 'jura', 'cargo']) {
    if (k === 'cargo' && tramite.lee().lectura) return
    const { [k]: _, ...tapado } = tramite.lee().tapado; pon({ tapado }); await espera(k === 'numero' && !yo.n ? 0 : 260)
  }
}

export async function empieza(a) {
  if (tramite.lee().fase) return
  pon({ fase: 'dnia', fallo: '', nota: '', tapado: { arroba: '', nombre: ' ', cargo: ' ', numero: 0, jura: 0, foto: null } })
  let r
  try { r = await pide('/api/entrar', { arroba: a }) } catch (e) {
    if (mio()) avisa(e.message); else olvidaArroba()
    return pon({ fase: '', tapado: null, ...(!mio() && { fallo: e.message }) })
  }
  const yo = recibe(r); await Promise.race([fotoDeX(yo.a), espera(2500)]); await destapa(yo); await lee()
  const { va } = ahora().tuyo; if (va) { quiereVivirEn(''); if (!mio().j) apunta({ provincia: va }) }
}

// Los tuits pasan de uno en uno hasta que hay cargo, y siempre se ven unos cuantos
async function enseñaPasar(tuits, acabado) {
  if (quieto() || tuits.length < 5) { pon({ pasan: tuits.slice(0, 4).map((texto, k) => ({ k, texto })) }); return espera(quieto() ? 0 : 1200) }
  for (let i = 0; !acabado() || i < Math.min(6, tuits.length); i++) {
    pon({ pasan: [{ k: i, texto: tuits[i % tuits.length] }, ...tramite.lee().pasan].slice(0, 4) }); await espera(acabado() ? 260 : 620)
  }
}
async function lee() {
  const { lectura } = tramite.lee(); if (mio()?.cargos || !lectura) return pon({ tapado: null, fase: '' })
  pon({ fase: 'leyendo', tapado: { cargo: 'Leyendo tus tuits' }, pasan: [] })
  let hecho = false; const pasa = enseñaPasar(lectura.tuits, () => hecho)
  try {
    const { de, ...yo } = await pide('/api/entrar', { lectura }); hecho = true; await pasa
    adoptaFicha(yo); apuntaLectura({ ...lectura, de }); await refresca()
  } catch (e) { hecho = true; await pasa; if (!mio()?.cargos) pon({ nota: 'fallo' }); avisa(e.message); apuntaLectura(null) }
  pon({ tapado: null, fase: '', pasan: [] })
}

// Leer los tuits de los enlaces que ha pegado la persona. Si alguno no vale, falla con el motivo
export async function leeEnlaces(enlaces) {
  const r = await pide('/api/entrar', { arroba: mio().a, enlaces }); document.activeElement?.blur()
  recibe({ ...r, lectura: r.lectura && { ...r.lectura, pegada: true } }); await lee()
}
// Al abrir la página: si has escrito tu arroba en otra, se empieza, y si se quedó a medias, se sigue
export function sigue() {
  if (tramite.lee().fase) return
  const { yo, soy } = ahora().tuyo; if (!yo) { apuntaLectura(null); if (soy) empieza(soy); return }
  const lectura = guardada(); pon({ lectura, fallo: '' }); if (lectura && !yo.cargos) lee()
}
