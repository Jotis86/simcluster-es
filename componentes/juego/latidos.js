// Cuando votan a alguien, su provincia late en el mapa
import { GEO } from '../../lib/comun/geo.js'
import { cajon } from './cajon.js'
import { quieto } from './ganchos.js'

export const latidos = cajon([]) // [{ k, p }]: los que se están viendo
let cuantos = 0
export function late(p) {
  if (!GEO[p] || quieto() || document.hidden) return
  const k = ++cuantos; latidos.pon([...latidos.lee(), { k, p }]); setTimeout(() => latidos.pon(latidos.lee().filter(l => l.k !== k)), 1700)
}
