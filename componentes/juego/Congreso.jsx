// El Congreso: un escaño por persona, con su cara. No hay tope, crece con cada una
import { memo, useMemo } from 'react'
import { aforo, asientos } from '../../lib/juego/carteles.js'
import { retrato } from '../../lib/juego/dibujo.js'
import { cuantos, num } from '../../lib/juego/textos.js'
import { ahora, usaJuego } from './almacen.js'
import { sacaDnia } from './avisos.js'
import { usaFoto } from './fotos.js'
import { usaCerca, usaLetras } from './ganchos.js'
import { conDetalle } from './globo.js'
import { Ir, suPagina } from './Ir.jsx'

const CARAS = 300 // a partir de aquí, solo la inicial: las sillas ya son demasiado pequeñas
const R = 500 // el radio del hemiciclo

const Libre = ({ sitio, r, alPulsar }) => <g className="asiento libre" transform={sitio} onClick={alPulsar} {...conDetalle(() => ['Escaño libre'])}><circle r={r.toFixed(1)} /></g>

const Escaño = memo(function Escaño({ a, p, sitio, r, tuyo, conCara }) {
  const foto = usaFoto(a, conCara), letras = usaLetras()
  const detalle = () => { const { lugar, puesto } = ahora(); return [tuyo ? 'Tu escaño' : '@' + a, puesto(a).titulo, p ? `Por ${lugar(p)}` : ''] }
  return (
    <Ir className={`asiento${tuyo ? ' yo' : ''}`} transform={sitio} a={suPagina(a)} aria-label={`@${a}`} {...conDetalle(detalle)}>
      {letras && <image href={retrato(a, 0, foto)} x={-r} y={-r} width={2 * r} height={2 * r} clipPath="url(#silla)" />}
      <circle r={r.toFixed(1)} />
    </Ir>
  )
})

export function Congreso() {
  const { abierto, gente, soyYo, yo } = usaJuego(), [seccion, cerca] = usaCerca('400px'), n = gente.length
  const { l: sillas, radio } = useMemo(() => asientos(aforo(n)), [n]), r = radio * R
  return (
    <section id="congreso" className="congreso" ref={seccion}>
      <div className="titular">
        <h2>El Congreso</h2>
        <p>A quien nominan le toca un escaño, y a quien sella su DNIA también. {abierto && 'No hay tope.'}</p>
      </div>
      <div className="hemiciclo">
        <svg viewBox={`${-R - 40} ${-R - 40} ${2 * R + 80} ${R + 80}`} role="group" aria-label={`Hemiciclo con ${cuantos(n, 'escaño ocupado', 'escaños ocupados')}`}>
          <clipPath id="silla" clipPathUnits="objectBoundingBox"><circle cx=".5" cy=".5" r=".5" /></clipPath>
          {sillas.map((s, i) => {
            const g = gente[i], sitio = `translate(${(s.x * R).toFixed(1)} ${(s.y * R).toFixed(1)})`
            return g
              ? <Escaño key={g.a} a={g.a} p={g.p} sitio={sitio} r={r} tuyo={soyYo(g.a)} conCara={cerca && i < CARAS} />
              : <Libre key={i} sitio={sitio} r={r} alPulsar={yo ? undefined : sacaDnia} />
          })}
        </svg>
        <p className="marcador"><b>{num(n)}</b>{n === 1 ? 'escaño ocupado' : 'escaños ocupados'}</p>
      </div>
    </section>
  )
}
