// Tu Gobierno: la última persona a la que le has dado cada cargo. Con cuatro ya se puede publicar
import { useState } from 'react'
import { foto } from '../../lib/juego/carteles.js'
import { CARGOS, TODOS } from '../../lib/juego/datos.js'
import { usaJuego } from './almacen.js'
import { fotosDe } from './fotos.js'
import { suPagina } from './Ir.jsx'
import { publica } from './publicar.js'

export function MiGobierno() {
  const { persona, tuyo, yo } = usaJuego(), [dibujando, ponDibujando] = useState(false), mio = {}
  for (const [c, t, a] of Object.values(tuyo.votos)) if (persona(a) && !(mio[c]?.[1] > t)) mio[c] = [a, t]
  const n = Object.keys(mio).length
  if (n < 4) return null

  async function enseña() {
    ponDibujando(true); const caras = await fotosDe(Object.values(mio).map(([a]) => a)); ponDibujando(false)
    const lienzo = document.createElement('canvas'); foto(lienzo, mio, 'Mi Gobierno del Simcluster', caras)
    let texto = 'Qué chulo esto, ¿no? Mi Gobierno del Simcluster:\n'
    for (const c of TODOS) { const linea = mio[c] && `\n${CARGOS[c][1]}: @${mio[c][0]}`; if (linea && (texto + linea).length < 215) texto += linea }
    publica(lienzo, 'mi-gobierno.png', texto, 'Haz el tuyo', yo ? suPagina(yo.a) : '/')
  }
  return (
    <div className="mio">
      <p>{n === 9 ? 'Ya tienes un Gobierno entero.' : `Has repartido ${n} de los 9 cargos.`}</p>
      <button type="button" className="boton hueco" onClick={enseña} disabled={dibujando}>Publicar mi Gobierno</button>
    </div>
  )
}
