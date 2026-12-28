// Los nombres que se han propuesto para cada provincia y sus votos, que solo hacen falta al abrir una ficha: { código: { de_siempre, lista: [{ id, x, n, votos }…] } }
import { pide } from './almacen.js'
import { cajon } from './cajon.js'

export const nombres = cajon(null)
export const traeNombres = () => pide('/api/nombres').then(nombres.pon, () => { /* se ven los de siempre, y se vuelve a preguntar */ })
