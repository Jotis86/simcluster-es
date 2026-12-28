// El Gobierno: cómo quedaría si se cerrara ya, la noche del 31 cargo a cargo y la foto final
import { useEffect, useRef, useState } from 'react'
import { foto } from '../../lib/juego/carteles.js'
import { TODOS } from '../../lib/juego/datos.js'
import { cuantos } from '../../lib/juego/textos.js'
import { LEGISLATURA, PLAZO, hora } from '../../lib/juego/tiempo.js'
import { ahora, usaJuego } from './almacen.js'
import { Ministro, Vacante } from './Cargo.jsx'
import { Confeti } from './Confeti.jsx'
import { Cuenta } from './Cuenta.jsx'
import { fotosDe } from './fotos.js'
import { usaEstrenado } from './ganchos.js'
import { publica } from './publicar.js'

function titular({ abierto, cierra, hayGobierno, total, votan }, salidos) {
  if (hayGobierno) return [`El Gobierno de ${LEGISLATURA}`, `Lo han elegido ${cuantos(votan, 'persona', 'personas')} con ${cuantos(total ?? 0, 'voto', 'votos')}. Toca una cara para ver quién le nombró.`]
  if (abierto) return ['Así va el Gobierno', `Cada cargo es para quien más votos tenga en él, y nadie se lleva dos. Se cierra el ${PLAZO} a las ${hora(cierra)}.`]
  return ['Se está formando Gobierno', `Han salido ${salidos} de los 9 cargos. La Presidencia, la última.`]
}

function PublicaFoto({ gobierno }) {
  const [dibujando, ponDibujando] = useState(false)
  async function enseña() {
    ponDibujando(true); const caras = await fotosDe(Object.values(gobierno).map(([a]) => a)); ponDibujando(false)
    const lienzo = document.createElement('canvas'); foto(lienzo, gobierno, `El Gobierno de ${LEGISLATURA}`, caras)
    publica(lienzo, `gobierno-${LEGISLATURA}.png`, `Qué chulo esto, ¿no? Ya hay Gobierno en la República del Simcluster. Preside @${gobierno.pre?.[0]}.`, 'Mira qué cargo tienes tú', '/')
  }
  return <p className="botones"><button type="button" className="boton amarillo" onClick={enseña} disabled={dibujando}>Publicar la foto</button></p>
}

// true si el Gobierno se ha formado mientras mirabas, o desde la última vez que entraste
function usaFiesta(hayGobierno) {
  const [fiesta, ponFiesta] = useState(false), habia = useRef(null)
  useEffect(() => { const ya = ahora().hayGobierno; if (habia.current === false && ya) ponFiesta(true); habia.current = ya }, [hayGobierno])
  return fiesta
}

export function Gobierno() {
  const j = usaJuego(), g = j.gobiernoAhora(), [titulo, texto] = titular(j, Object.keys(g).length), estrenado = usaEstrenado(), fiesta = usaFiesta(j.hayGobierno)
  const falta = j.abierto ? 'Nadie todavía' : j.hayGobierno ? 'Vacante' : 'Falta por salir'
  return (
    <section id="gobierno" className="gobierno">
      <div className="titular">
        <h2>{titulo}</h2>
        <p>{texto}</p>
        {j.abierto && <Cuenta hasta={j.cierra} />}
        {j.hayGobierno && <PublicaFoto gobierno={g} />}
      </div>
      <div className="cargos">
        {TODOS.map(c => g[c] ? <Ministro key={c + g[c][0]} c={c} a={g[c][0]} votos={g[c][1]} nuevo={estrenado} /> : <Vacante key={c} c={c}>{falta}</Vacante>)}
      </div>
      {fiesta && <Confeti />}
    </section>
  )
}
