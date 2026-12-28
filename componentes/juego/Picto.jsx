// El dibujo de cada cargo
import { PICTOS } from '../../lib/juego/dibujo.js'

export function Picto({ c }) {
  const [trazo, corte] = PICTOS[c]
  return <svg viewBox="0 0 48 48" className="picto" aria-hidden="true"><path d={trazo} />{corte && <path d={corte} className="corte" />}</svg>
}
