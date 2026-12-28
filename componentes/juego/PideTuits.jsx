// Los tuits que pegas tú, cuando no se han podido leer en X
import { useState } from 'react'
import { CONFIG } from '../../lib/juego/config.js'
import { sal, usaJuego } from './almacen.js'
import { Fuera } from './Ir.jsx'
import { empieza, leeEnlaces, tramite } from './tramite.js'

// Se guardan mientras vas a X a por otro enlace, que el móvil puede recargar la página
const PEGADOS = 'simcluster-enlaces', CUALES = Array.from({ length: CONFIG.lectura.enlaces }, (_, i) => i)
const pegados = () => { try { return JSON.parse(sessionStorage.getItem(PEGADOS)) ?? [] } catch { return [] } }
const guarda = l => { try { sessionStorage.setItem(PEGADOS, JSON.stringify(l)) } catch { /* sin almacenamiento se puede seguir */ } }

export function PideTuits() {
  const { lee, yo } = usaJuego(), { nota } = tramite.usa(), [antes] = useState(pegados), [error, ponError] = useState(''), [mirando, ponMirando] = useState(false)
  const dicen = formulario => CUALES.map(i => formulario.elements[`tuit-${i + 1}`].value.trim())
  async function manda(e) {
    e.preventDefault(); const enlaces = dicen(e.currentTarget); ponMirando(true); ponError('')
    try { await leeEnlaces(enlaces) } catch (x) { ponError(x.message); ponMirando(false) }
  }
  return (
    <>
      <h2>Faltan tus tuits</h2>
      <p>{lee !== false && 'Ahora mismo X no nos deja leerlos. '}Pega hasta {CUALES.length} enlaces de tuits tuyos y el cargo sale de ellos.</p>
      <form className="pega" onInput={e => guarda(dicen(e.currentTarget))} onSubmit={manda}>
        {CUALES.map(i => (
          <div key={i} className="campo ancho">
            <label htmlFor={`tuit-${i + 1}`}>Enlace {i + 1}{i > 0 && ', si quieres'}</label>
            <input id={`tuit-${i + 1}`} type="url" required={!i} placeholder="https://x.com/" autoComplete="off" defaultValue={antes[i] ?? ''} />
          </div>
        ))}
        <p className="error ancho" role="alert">{error}</p>
        <p className="botones ancho">
          <button className="boton amarillo" disabled={mirando}>Ver mi cargo</button>
          <Fuera className="boton hueco" href={`https://x.com/${yo.a}`}>Abrir mi perfil en X</Fuera>
        </p>
      </form>
      <p className="nota">En X, pulsa compartir en el tuit y copia el enlace. Los tuits los lee una IA de OpenAI y no los guardamos.</p>
      <p className="sueltos">
        {lee && nota !== 'cupo' && <button type="button" className="enlace" onClick={() => empieza(yo.a)}>Volver a intentarlo sin enlaces</button>}
        {!yo.j && <button type="button" className="enlace" onClick={sal}>No soy @{yo.a}</button>}
      </p>
    </>
  )
}
