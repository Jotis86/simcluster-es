// A quién le toca ahora en el juego. Sale una persona, le das un ministerio y pasa a la siguiente
import { suma } from '../../lib/juego/recuento.js'
import { ahora } from './almacen.js'
import { cajon } from './cajon.js'
import { fotoDeX } from './fotos.js'

const NADIE = { empezada: false, a: null, ultimo: null, vez: 0, foco: false }
// a: quién está saliendo, si queda alguien. ultimo: lo último que has dado, [arroba, cargo]. vez: cuántas han salido. foco: si se ha llegado con un botón y hay que llevar allí el teclado
export const turno = cajon(NADIE)
const pon = cambios => turno.pon({ ...turno.lee(), ...cambios }), id = a => a.toLowerCase()

// Sale antes quien menos votos tiene, con algo de azar para que no a todo el mundo le salgan en el mismo orden
const azar = new Map()
const espera = a => { if (!azar.has(id(a))) azar.set(id(a), Math.random() * 3); return Math.log2(1 + suma(ahora().votosA(a))) + azar.get(id(a)) }
export function quedan() {
  const { gente, soyYo, tuyo: { votos, paso } } = ahora(), { a: actual } = turno.lee()
  return gente.map(g => g.a).filter(a => !soyYo(a) && !votos[id(a)] && !paso[id(a)] && a !== actual).sort((x, y) => espera(x) - espera(y))
}

let reloj
export function sale(a, foco = false) {
  clearTimeout(reloj); pon({ empezada: true, a: a ?? null, vez: turno.lee().vez + 1, foco })
  quedan().slice(0, 2).forEach(fotoDeX) // las dos siguientes, para que no se vea cargar
}
export const sigue = foco => sale(quedan()[0], foco)
export const olvida = () => { clearTimeout(reloj); turno.pon(NADIE) }

// Al darle el cargo c a la persona a. respuesta: lo que conteste el servidor, null si ha dicho que no. sola: si después pasa sola a la siguiente
export function haDado(a, c, respuesta, sola, alEntrar) {
  const nueva = !ahora().persona(a) // con tu voto entra en el país, si el servidor la da por buena
  const apunta = () => {
    pon({ ultimo: [a, c] }); if (turno.lee().a !== a) return
    clearTimeout(reloj); if (sola) reloj = setTimeout(() => { if (turno.lee().a === a) sigue() }, 2200)
  }
  if (!nueva) apunta()
  respuesta.then(ok => {
    if (ok === null) { clearTimeout(reloj); if (turno.lee().ultimo?.[0] === a) pon({ ultimo: null }) } else if (nueva) { alEntrar(); apunta() }
  })
}
// Cuando cambia algo del país: si aún no ha salido nadie, si quien estaba saliendo se ha retirado o si ha entrado gente
export function repasa(pedida) {
  const { gente, listo, persona, soyYo, tuyo } = ahora(), { empezada, a } = turno.lee()
  if (!empezada) { if (listo || gente.length) pedida && !soyYo(pedida) ? sale(persona(pedida)?.a ?? pedida) : sigue() }
  else if (a ? listo && !persona(a) && tuyo.votos[id(a)] : quedan().length) sigue()
}
