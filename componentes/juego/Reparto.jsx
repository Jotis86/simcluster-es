// Los nueve ministerios para una persona. Se toca uno y se ve qué le ha dado el resto.
import { CARGOS, TODOS } from '../../lib/juego/datos.js'
import { suma } from '../../lib/juego/recuento.js'
import { nombra, usaJuego } from './almacen.js'
import { Picto } from './Picto.jsx'

// al(cargo, evento, respuesta): cuando se elige uno. respuesta es una promesa: null si el servidor ha dicho que no. mira: solo se ve, porque es tu página
export function Reparto({ a, al, mira = false }) {
  const { abierto, miVoto, votosA } = usaJuego(), votos = votosA(a), n = suma(votos), elegido = miVoto(a), ver = mira || !!elegido || !abierto
  const Tecla = mira ? 'div' : 'button'
  return (
    <div className={`reparto${mira ? ' mira' : ''}${ver ? ' visto' : ''}`} role="group" aria-label={`Ministerios para @${a}`}>
      {TODOS.map(c => {
        const parte = n ? (votos[c] ?? 0) / n : 0
        const boton = mira ? {} : { type: 'button', disabled: !abierto, 'aria-pressed': c === elegido, onClick: e => al?.(c, e, c === elegido ? Promise.resolve(true) : nombra(a, c)) }
        return (
          <Tecla key={c} className="ministerio" data-c={c} style={{ '--k': ver ? parte : 0 }} {...boton}>
            <Picto c={c} /><span>{CARGOS[c][0]}</span><b>{ver && n ? `${Math.round(parte * 100)} %` : ''}</b>
          </Tecla>
        )
      })}
    </div>
  )
}
