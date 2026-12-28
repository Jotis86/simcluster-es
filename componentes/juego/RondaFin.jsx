// Cuando ya no queda nadie a quien darle un ministerio
import { useEffect, useRef } from 'react'
import { cuantos } from '../../lib/juego/textos.js'
import { recupera, usaHechos, usaJuego } from './almacen.js'
import { sigue, turno } from './ronda.js'
import { Ultimo } from './Ronda.jsx'

export function RondaFin() {
  const { gente, persona, tuyo } = usaJuego(), hechos = usaHechos(), titulo = useRef(null)
  const pasados = Object.keys(tuyo.paso).filter(persona).length
  useEffect(() => { if (turno.lee().foco) titulo.current.focus({ preventScroll: true }) }, [])
  return (
    <div className="ronda fin">
      <div className="dice">
        <h2 ref={titulo} tabIndex={-1}>{!gente.length ? 'Todavía no hay nadie' : hechos ? 'Has repartido a todo el mundo' : 'No queda nadie por repartir'}</h2>
        <p>{gente.length ? `Le has dado ministerio a ${cuantos(hechos, 'persona', 'personas')}. Si falta alguien, escribe su arroba aquí debajo.` : 'Nomina a la primera persona y dale un ministerio.'}</p>
        {pasados > 0 && (
          <p className="botones">
            <button type="button" className="boton hueco" onClick={() => { recupera(); sigue(true) }}>Volver a {pasados === 1 ? 'la persona' : `las ${pasados}`} que no conocías</button>
          </p>
        )}
        <Ultimo />
      </div>
    </div>
  )
}
