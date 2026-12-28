// La cara de cada persona en las listas: su foto de X y, mientras llega o si no hay, su inicial
import { retrato } from '../../lib/juego/dibujo.js'
import { usaFoto } from './fotos.js'
import { usaCerca, usaLetras } from './ganchos.js'

export function Cara({ a }) {
  const [ref, cerca] = usaCerca(), foto = usaFoto(a, cerca), letras = usaLetras()
  return <img ref={ref} src={letras ? retrato(a, 0, foto) : undefined} alt="" width="48" height="48" className="cara" />
}
