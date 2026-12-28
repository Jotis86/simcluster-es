// Cada uno de los nueve cargos del Gobierno: con la foto de quien lo lleva o vacante
import { useState } from 'react'
import { CARGOS } from '../../lib/juego/datos.js'
import { retrato } from '../../lib/juego/dibujo.js'
import { cuantos } from '../../lib/juego/textos.js'
import { usaFoto } from './fotos.js'
import { Ir, suPagina } from './Ir.jsx'
import { Picto } from './Picto.jsx'

export const Vacante = ({ c, children }) => <article className="cargo vacante" data-c={c}><Picto c={c} /><h3>{CARGOS[c][0]}</h3><p>{children}</p></article>

// nuevo: si acaba de llegar al cargo, sale poco a poco
export function Ministro({ c, a, votos, nuevo }) {
  const foto = usaFoto(a), [sale] = useState(nuevo)
  return (
    <article className={`cargo ministro${sale ? ' sale' : ''}`} data-c={c} data-a={a} style={{ '--n': a.length + 1 }}>
      <Ir a={suPagina(a)}>
        <img src={retrato(a, c === 'pre' ? 2 : 1, foto)} alt="" />
        <span className="pie-foto"><b>@{a}</b><span className="nombre-cargo">{CARGOS[c][0]}</span><span>{cuantos(votos, 'voto', 'votos')}</span></span>
      </Ir>
    </article>
  )
}
