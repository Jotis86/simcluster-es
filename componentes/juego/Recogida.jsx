// Lo que ve la moderación: las ideas que han llegado. ultima: el número de la que acabas de mandar, para volver a mirar
import { useCallback, useEffect, useState } from 'react'
import { cuantos, hace } from '../../lib/juego/textos.js'
import { pide, usaJuego } from './almacen.js'
import { avisa } from './avisos.js'
import { Fuera } from './Ir.jsx'

const Carta = ({ de: { a, ok, s, t, x }, alBorrar }) => (
  <li className={s === '-' ? 'menos' : 'mas'}>
    <p className="letra">{x}</p>
    <p className="nota">{a ? <><Fuera href={`https://x.com/${a}`}>@{a}</Fuera>{!ok && ' (sin comprobar)'}</> : 'Sin arroba'}, {hace(t)}</p>
    <button type="button" className="enlace" onClick={alBorrar}>Borrar</button>
  </li>
)

export function Recogida({ ultima }) {
  const { yo } = usaJuego(), quien = yo?.mod ? yo.n : 0, [ideas, ponIdeas] = useState(null)
  const recoge = useCallback((cuerpo = { lee: true }) => pide('/api/ideas', cuerpo).then(r => ponIdeas(r.ideas), e => avisa(e.message)), [])
  useEffect(() => { if (quien) recoge() }, [quien, ultima, recoge])
  if (!quien || !ideas) return null
  const borra = id => { if (confirm('¿Borrar esta idea? No se puede deshacer.')) recoge({ borra: id }) }
  return (
    <section className="recogida">
      <h2>{ideas.length ? cuantos(ideas.length, 'idea en el buzón', 'ideas en el buzón') : 'El buzón está vacío'}</h2>
      <ul className="cartas">{ideas.map(i => <Carta key={i.id} de={i} alBorrar={() => borra(i.id)} />)}</ul>
    </section>
  )
}
