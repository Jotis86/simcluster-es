// Lo que puedes corregir de tu DNIA: dónde vives, el nombre y la firma. El nombre y la firma no salen de tu navegador
import { useState } from 'react'
import { provinciasPorNombre } from '../../lib/juego/vista.js'
import { ahora, apunta, cambiaDnia, usaJuego } from './almacen.js'
import { avisa } from './avisos.js'

const Campo = ({ cual, rotulo, largo }) => (
  <div className="campo">
    <label htmlFor={cual}>{rotulo}</label>
    <input id={cual} maxLength={largo} defaultValue={ahora().tuyo.dnia[cual]} onChange={e => cambiaDnia({ [cual]: e.target.value.trim() })} />
  </div>
)

export function Datos() {
  const { provincias, yo } = usaJuego(), [elegida, ponElegida] = useState(null), [guardando, ponGuardando] = useState(false), [error, ponError] = useState('')
  const vive = yo.p || '', puesta = elegida ?? vive
  // Sin sellar se queda en tu navegador. Con el DNIA sellado cambia tu escaño, así que hay que pulsar el botón
  function elige(p) { if (yo.j) ponElegida(p); else if (p) apunta({ provincia: p }) }
  async function guarda(e) {
    e.preventDefault(); if (!yo.j) return
    ponGuardando(true); ponError('')
    try { const v = await apunta({ provincia: puesta }); avisa(`Tu escaño es por ${ahora().lugar(v.p)}.`) } catch (x) { ponError(x.message) }
    ponGuardando(false); ponElegida(null)
  }
  return (
    <form id="form-dnia" className="papel" autoComplete="off" onSubmit={guarda}>
      <div className="ancho">
        <h2>{vive ? '¿Algo mal?' : '¿Dónde vives?'}</h2>
        {!vive && <p>Al decirlo sales en el mapa.</p>}
      </div>
      <div className="campo">
        <label htmlFor="provincia">Vives en</label>
        <select id="provincia" value={puesta} onChange={e => elige(e.target.value)}>
          {!vive && <option value="">Elige</option>}
          {provinciasPorNombre(provincias).map(([p, n]) => <option key={p} value={p}>{n}</option>)}
        </select>
      </div>
      <Campo cual="nombre" rotulo="Nombre" largo={40} />
      <Campo cual="firma" rotulo="Firma" largo={18} />
      <p className="ancho">{yo.j > 0 && puesta && puesta !== vive && <button className="boton" disabled={guardando}>Guardar provincia</button>}</p>
      <p className="error ancho" role="alert">{error}</p>
    </form>
  )
}
