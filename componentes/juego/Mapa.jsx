// El mapa con sus nombres y cuánta gente vive en cada provincia. Se toca una para ver su ficha
import { memo, useEffect, useMemo, useRef } from 'react'
import { CANARIAS, GEO } from '../../lib/comun/geo.js'
import { TIERRA, rotulos } from '../../lib/juego/dibujo.js'
import { cuantos, num } from '../../lib/juego/textos.js'
import { provinciasPorNombre } from '../../lib/juego/vista.js'
import { ahora, usaJuego } from './almacen.js'
import { Chinchetas } from './Chinchetas.jsx'
import { conDetalle } from './globo.js'
import { latidos } from './latidos.js'
import { miraProvincia, usaMirada } from './mirada.js'

const viven = p => ahora().gente.filter(g => g.p === p).length
const cuenta = p => { const n = viven(p); return [ahora().lugar(p), n ? `Aquí ${n === 1 ? 'vive una persona' : `viven ${num(n)}`}` : 'Aquí no vive nadie todavía'] }

const Provincia = memo(function Provincia({ id, mirada, late }) {
  return <path data-id={id} d={GEO[id].d} fill={TIERRA[GEO[id].c]} className={[mirada && 'sel', late && 'vota'].filter(Boolean).join(' ')} onClick={() => miraProvincia(id)} {...conDetalle(() => cuenta(id))} />
})

function Tierra() {
  const mirada = usaMirada(), laten = new Set(latidos.usa().map(l => l.p))
  const orden = Object.keys(GEO).sort((a, b) => (a === mirada) - (b === mirada)) // la que se mira, encima de las demás
  return <g className="tierra">{orden.map(id => <Provincia key={id} id={id} mirada={id === mirada} late={laten.has(id)} />)}</g>
}

const Rotulo = ({ r, mirada }) => (
  <>
    {r.ancla && <path d={`M${r.ancla}L${r.x} ${r.y + (r.y < r.ancla[1] ? 7 : -11)}`} className="guia" />}
    <text data-r={r.id} className={[r.mar && 'mar', mirada && 'sel'].filter(Boolean).join(' ')}>
      {r.lineas.map((l, i) => <tspan key={i} x={r.x} y={r.y + 4 + (i - (r.lineas.length - 1) / 2) * 12.5}>{l}</tspan>)}
    </text>
  </>
)
const Ondas = () => <g className="ondas">{latidos.usa().map(({ k, p }) => <g key={k} className="onda" transform={`translate(${GEO[p].x} ${GEO[p].y})`}><circle r="26" /></g>)}</g>

function resumen({ cerrado, gente }) {
  const n = new Set(gente.map(g => g.p).filter(Boolean)).size
  if (cerrado) return cerrado
  if (!n) return 'Está todo por repoblar.'
  return `Hay gente en ${cuantos(n, 'provincia', 'provincias')}. ${n < 52 ? `Quedan ${52 - n} por repoblar.` : 'No queda ninguna vacía.'}`
}

export function Mapa() {
  const j = usaJuego(), mirada = usaMirada(), { provincias } = j, marco = useRef(null)
  const nombres = useMemo(() => rotulos(provincias), [provincias]), opciones = useMemo(() => provinciasPorNombre(provincias), [provincias])
  // En el móvil el mapa es más ancho que la pantalla, para que los nombres se lean, y se arrastra. Al abrir sale centrada la provincia que se mira, la tuya o Madrid
  useEffect(() => {
    const p = new URLSearchParams(location.search).get('p'), m = marco.current
    const caja = m.querySelector(`[data-id="${GEO[p] ? p : ahora().yo?.p || '28'}"]`).getBBox()
    m.scrollLeft = (caja.x + caja.width / 2) / 1008 * m.scrollWidth - m.clientWidth / 2
  }, [])
  return (
    <div className="mapa">
      <div className="marco" ref={marco}>
        <svg id="mapa" viewBox="0 44 1008 712" role="group" aria-label="Mapa con las 52 provincias, sus nombres y cuánta gente vive en cada una">
          <path d={CANARIAS} className="recuadro" />
          <Tierra />
          <g className="letras">{nombres.map(r => <Rotulo key={r.id} r={r} mirada={r.id === mirada} />)}</g>
          <Ondas />
          <Chinchetas rotulos={nombres} />
        </svg>
      </div>
      <div className="bajo">
        <p>{resumen(j)}</p>
        <div className="campo">
          <label htmlFor="ir">Ver una provincia</label>
          <select id="ir" value={mirada} onChange={e => miraProvincia(e.target.value)}>
            <option value="">Elige</option>
            {opciones.map(([p, n]) => <option key={p} value={p}>{n}</option>)}
          </select>
        </div>
      </div>
    </div>
  )
}
