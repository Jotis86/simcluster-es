// Lo que se le dice a quien está mirando. Lo pinta Avisos.jsx
import { cajon } from './cajon.js'

export const avisos = cajon({ texto: '', enlace: '', rotulo: '', visto: false, hoja: false })
const cambia = que => avisos.pon({ ...avisos.lee(), ...que })

let reloj
// enlace: una dirección del juego (/dnia) o de fuera (https://…)
export function avisa(texto, enlace = '', rotulo = '') {
  cambia({ texto, enlace, rotulo, visto: true }); clearTimeout(reloj); reloj = setTimeout(() => cambia({ visto: false }), 9000)
}
// Para lo que hay que ser alguien. Devuelve null, que es lo que contesta quien no ha podido hacer algo
export const sacaDnia = () => { cambia({ hoja: true }); return null }
export const cierraHoja = () => cambia({ hoja: false })
