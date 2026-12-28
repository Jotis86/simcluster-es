// Cuánta gente vive en cada provincia. La tuya va en amarillo
import { useLayoutEffect, useRef, useState } from 'react'
import { usaJuego } from './almacen.js'
import { usaLetras } from './ganchos.js'
import { conDetalle } from './globo.js'
import { hueco } from './hueco.js'
import { miraProvincia } from './mirada.js'

function Chincheta({ p, gente, sitio: [x, y], tuya, orden }) {
  const { lugar } = usaJuego(), n = gente.length, [retraso] = useState(`${orden * 25}ms`)
  const detalle = () => [lugar(p), gente.slice(0, 4).map(g => '@' + g.a).join(', ') + (n > 4 ? ` y ${n - 4} más` : '')]
  return (
    <g className={`chincheta nueva${tuya ? ' tuya' : ''}`} transform={`translate(${x} ${y})`} onClick={() => miraProvincia(p)} {...conDetalle(detalle)}>
      <g className="cuerpo" style={{ animationDelay: retraso }}>
        <circle cy="6" r={n > 9 ? 11 : 9.6} />
        <text y="11">{n}</text>
      </g>
    </g>
  )
}

export function Chinchetas({ rotulos }) {
  const { gente, yo } = usaJuego(), letras = usaLetras(), grupo = useRef(null)
  const [sitios, ponSitios] = useState({}) // { código: [x, y, el nombre que tenía al medirlo] }
  const vecinos = [...Map.groupBy(gente.filter(g => g.p), g => g.p)], donde = vecinos.map(([p]) => p).join()
  // Hay que medir los nombres ya pintados, así que se colocan después de pintar el mapa y con las letras cargadas
  useLayoutEffect(() => {
    if (!letras || !donde) return
    const nombre = Object.fromEntries(rotulos.map(r => [r.id, r.lineas.join('|')])), mapa = grupo.current.ownerSVGElement
    ponSitios(antes => {
      const ya = Object.fromEntries(Object.entries(antes).filter(([p, s]) => s[2] === nombre[p])), puestas = Object.values(ya)
      for (const p of donde.split(',')) if (!ya[p]) { ya[p] = [...hueco(mapa, p, puestas), nombre[p]]; puestas.push(ya[p]) }
      return ya
    })
  }, [letras, donde, rotulos])
  return (
    <g className="chinchetas" ref={grupo}>
      {vecinos.map(([p, l], i) => sitios[p] && <Chincheta key={p} p={p} gente={l} sitio={sitios[p]} tuya={p === yo?.p} orden={i + 1} />)}
    </g>
  )
}
