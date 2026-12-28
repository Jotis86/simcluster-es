// Lo último que ha pasado. Cada novedad late en la provincia de esa persona
import { useEffect, useRef, useState } from 'react'
import { cartera } from '../../lib/juego/datos.js'
import { hace } from '../../lib/juego/textos.js'
import { usaJuego } from './almacen.js'
import { usaEstrenado } from './ganchos.js'
import { IrA } from './Ir.jsx'
import { late } from './latidos.js'

// Cada novedad llega como [qué, cuándo, a quién, qué cargo]
const NOTICIAS = {
  voto: (a, c) => <>A <IrA a={a} /> le dan {cartera(c)}</>,
  nomina: (a, c) => <>Entra <IrA a={a} />, para {cartera(c)}</>,
  acepta: a => <><IrA a={a} /> ya tiene DNIA</>,
  estrena: (a, c) => <><IrA a={a} /> ya es {c}</>,
}
function Noticia({ de: [que, t, a, c], nueva }) {
  const [entra] = useState(nueva)
  return <li className={entra ? 'entra' : undefined}><span>{NOTICIAS[que](a, c)}</span><time>{hace(t)}</time></li>
}

export function Teletipo() {
  const { listo, novedades, persona } = usaJuego(), estrenado = usaEstrenado()
  const vistos = useRef(0) // hasta cuándo se han enseñado en el mapa
  useEffect(() => {
    if (!listo) return
    const nuevas = novedades.filter(([, t]) => t > (vistos.current || Date.now() - 36e5)).slice(0, 6).reverse()
    vistos.current = Math.max(vistos.current || 1, ...novedades.map(([, t]) => t))
    nuevas.forEach(([, , a], i) => setTimeout(() => late(persona(a)?.p), 400 + i * 550))
  }, [listo, novedades, persona])
  return (
    <div id="directo">
      <h2>Ahora mismo</h2>
      <ol className="teletipo">
        {novedades.slice(0, 6).map(n => <Noticia key={`${n[0]}${n[1]}${n[2]}`} de={n} nueva={estrenado} />)}
        {!novedades.length && <li>Aún no ha votado nadie. El primer ministerio lo puedes dar tú.</li>}
      </ol>
    </div>
  )
}
