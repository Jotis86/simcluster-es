// El globo con el detalle de cada marca, con ratón, dedo o teclado. Lo pinta Avisos.jsx
import { cajon } from './cajon.js'

export const globo = cajon(null) // { filas, x, y }: qué dice y a qué altura
const esconde = () => globo.pon(null)

// Se pone en el elemento: <path {...conDetalle(() => ['Teruel', 'Aquí viven 12'])} />
export function conDetalle(filas) {
  const enseña = e => {
    const r = e.currentTarget.getBoundingClientRect()
    globo.pon({ filas: filas(), x: e.clientX || r.x + r.width / 2, y: e.clientX ? e.clientY : r.y })
  }
  return { onPointerMove: enseña, onFocus: enseña, onPointerLeave: esconde, onBlur: esconde }
}
