// Una persona del juego: su foto, los nueve ministerios y pasar a la siguiente
import { useEffect, useRef } from 'react'
import { cartera } from '../../lib/juego/datos.js'
import { retrato } from '../../lib/juego/dibujo.js'
import { suma } from '../../lib/juego/recuento.js'
import { cita, num } from '../../lib/juego/textos.js'
import { tuits } from '../../lib/juego/tuits.js'
import { pasaDe, usaHechos, usaJuego } from './almacen.js'
import { avisa } from './avisos.js'
import { usaFoto } from './fotos.js'
import { Fuera, suPagina } from './Ir.jsx'
import { tuitea } from './publicar.js'
import { Reparto } from './Reparto.jsx'
import { haDado, sale, sigue, turno } from './ronda.js'

function Sobre({ a }) {
  const { lugar, persona } = usaJuego(), g = persona(a)
  return <p className="sobre">{g?.f ? `Promete: ${cita(g.f)}` : !g ? 'No estaba en la lista. Con tu voto entra.' : g.p ? `Vive en ${lugar(g.p)}.` : ''}</p>
}

function Mandos({ a }) {
  const { gente, miVoto, soyYo, votosA } = usaJuego(), n = suma(votosA(a)), hechos = usaHechos()
  if (miVoto(a)) {
    return (
      <div className="mandos">
        <button type="button" className="boton" onClick={() => sigue(true)}>Siguiente</button>
        <p>{n === 1 ? 'Eres la primera persona que le da algo.' : `Le han votado ${num(n)} personas.`}</p>
      </div>
    )
  }
  return (
    <div className="mandos">
      <button type="button" className="boton hueco" onClick={() => { pasaDe(a); sigue(true) }}>No sé quién es</button>
      <p>{hechos ? `Llevas ${num(hechos)} de ${num(gente.filter(g => !soyYo(g.a)).length)}.` : 'Vota sin registro, y puedes cambiarlo hasta el último día.'}</p>
    </div>
  )
}

// Lo último que has dado, por si quieres contarlo o cambiarlo
export function Ultimo() {
  const { a: actual, ultimo } = turno.usa(), [a, c] = ultimo ?? []
  return (
    <p className="ultimo">
      {a && <><span>A @{a} le has dado {cartera(c)}.</span><button type="button" className="enlace" onClick={() => tuitea(tuits.aviso(a, c), suPagina(a))}>Decírselo en X</button></>}
      {a && a !== actual && <button type="button" className="enlace" onClick={() => sale(a, true)}>Cambiarlo</button>}
    </p>
  )
}

export function Ronda({ a }) {
  const titulo = useRef(null), foto = usaFoto(a)
  useEffect(() => { if (turno.lee().foco) titulo.current.focus({ preventScroll: true }) }, [])
  // Con el teclado no pasa sola a la siguiente: e.detail son los clics del ratón o del dedo
  const elige = (c, e, respuesta) => haDado(a, c, respuesta, e.detail > 0, () => avisa(`@${a} ya tiene escaño en el Congreso.`))
  return (
    <div className="ronda sale">
      <Fuera className="retrato" href={`https://x.com/${a}`} title={`Ver a @${a} en X`}><img src={retrato(a, 3, foto)} alt={`Foto de perfil de @${a}`} width="600" height="600" /></Fuera>
      <div className="dice">
        <h2 ref={titulo} tabIndex={-1}>¿Qué ministerio le das a <span className="quien">@{a}</span>?</h2>
        <Sobre a={a} />
        <Reparto a={a} al={elige} />
        <Mandos a={a} />
        <Ultimo />
      </div>
    </div>
  )
}
