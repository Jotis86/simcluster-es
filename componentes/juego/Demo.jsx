// Solo en local: la barra para saltar de fase. Quien cambia la fase es desarrollo/juego.mjs
import { en } from '../../lib/juego/config.js'
import { usaJuego } from './almacen.js'

const FASES = { abierto: 'Antes del cierre', noche: 'La noche del 31', gobierno: 'Con Gobierno', cupo: 'X sin saldo' }
const salta = async f => { await fetch(en(`/fase?f=${f}`)); location.reload() }

export function Demo() {
  if (!usaJuego().demo) return null
  return (
    <p id="demo" className="demo">
      Demo con gente y tuits inventados. {Object.entries(FASES).map(([f, texto]) => <button key={f} type="button" className="enlace" onClick={() => salta(f)}>{texto}</button>)}
    </p>
  )
}
