// El cargo que te toca, y cómo se llega a él: escribir la arroba, ver pasar los tuits o pegar enlaces
import { useEffect, useRef } from 'react'
import { forma } from '../../lib/juego/datos.js'
import { apunta, sal, usaJuego } from './almacen.js'
import { avisa } from './avisos.js'
import { quieto } from './ganchos.js'
import { Ir, suPagina } from './Ir.jsx'
import { PideArroba, QUE_LEEMOS } from './PideArroba.jsx'
import { PideTuits } from './PideTuits.jsx'
import { tramite } from './tramite.js'

const cambia = que => apunta(que).catch(e => avisa(e.message))
export const NoSoy = ({ a }) => <button type="button" className="enlace" onClick={sal}>No soy @{a}</button>

function Quien() {
  const { lee } = usaJuego(), { fallo } = tramite.usa()
  return (
    <>
      <h2>¿Qué cargo te toca?</h2>
      <p>Escribe tu arroba. Sale tu DNIA y el cargo lo deciden tus tuits.</p>
      {fallo && <p className="error" role="alert">{fallo}</p>}
      <PideArroba />
      {lee && <p className="nota">{QUE_LEEMOS}</p>}
    </>
  )
}

const Haciendo = () => (
  <>
    <h2>Haciendo tu DNIA</h2>
    <p>{usaJuego().lee === false ? 'Buscamos tu cuenta en X.' : 'Con lo que pone en tu perfil de X.'}</p>
  </>
)

function Leyendo() {
  const { lectura: { bio, pegada, tuits }, pasan } = tramite.usa(), n = tuits.length
  const cuales = pegada ? n === 1 ? 'El que has pegado' : 'Los que has pegado' : n === 1 ? 'El último' : `Los ${n} últimos`
  return (
    <>
      <h2>Leyendo tus tuits</h2>
      <p>{n ? `${cuales}. Tarda unos segundos.` : `No hay ninguno. ${bio ? 'Vamos con tu biografía.' : 'Algo habrá que darte.'}`}</p>
      <ol className="tuits">{pasan.map(({ k, texto }) => <li key={k} className={n < 5 ? undefined : 'entra'}>{texto}</li>)}</ol>
    </>
  )
}

// A quien pidió no salir no se le leen los tuits hasta que vuelve con uno suyo
const Fuera = ({ a, alPublicar }) => (
  <>
    <h2>Pediste no salir aquí</h2>
    <p>Si publicas el tuit y pegas el enlace, vuelves y leemos tus tuits para darte un cargo.</p>
    <p className="botones"><button type="button" className="boton amarillo" onClick={alPublicar}>Publicar en X</button></p>
    <p><NoSoy a={a} /></p>
  </>
)

// Directora, Director o Director/a: lo dice cada cual
function Formas({ neutro, puesta }) {
  const parte = neutro.match(/^.*\/a\b/)?.[0]; if (!parte) return null
  return <p className="formas">{['a', 'o', ''].map(g => <button key={g} type="button" className="forma" aria-pressed={puesta === g} onClick={() => cambia({ g })}>{forma(parte, g)}</button>)}</p>
}

function TeToca({ alPublicar }) {
  const { abierto, puesto, yo } = usaJuego(), { lectura } = tramite.usa(), p = puesto(yo.a)
  const suyos = p.propio && yo.cargos, varios = suyos?.length > 1 && abierto, prueba = suyos && lectura?.de && lectura.tuits[lectura.de[yo.cual] - 1] // el tuit del que ha salido
  return (
    <>
      <h2>Te toca ser</h2>
      <p className="toca">{p.titulo}</p>
      <Formas neutro={p.neutro} puesta={yo.g || ''} />
      <p>{suyos ? suyos[yo.cual][1] : p.dice}.</p>
      {prueba && <ul className="tuits"><li className="este">{prueba}</li></ul>}
      <p className="botones">
        {yo.j ? <Ir className="boton amarillo" a={suPagina(yo.a)}>Ver mi nombramiento</Ir> : <button type="button" className="boton amarillo" onClick={alPublicar}>Publicar en X</button>}
        {varios && <button type="button" className="boton hueco" onClick={() => cambia({ cual: (yo.cual + 1) % suyos.length })}>Prefiero otro</button>}
      </p>
      {varios && <p className="nota">Hay {suyos.length} propuestas. Te quedas con la que esté puesta.</p>}
      {!yo.j && <p><NoSoy a={yo.a} /></p>}
    </>
  )
}

export function TuCargo({ alPublicar }) {
  const { sinCargo, yo } = usaJuego(), { fase, nota } = tramite.usa(), caja = useRef(null), antes = useRef(fase)
  useEffect(() => { // al empezar a leer y al acabar, que se vea
    const leia = antes.current === 'leyendo'; antes.current = fase; if (!leia && fase !== 'leyendo') return
    const { top } = caja.current.getBoundingClientRect(); if (top > innerHeight * .6 || top < 0) caja.current.scrollIntoView({ behavior: quieto() ? 'instant' : 'smooth', block: 'center' })
  }, [fase])
  return (
    <div className="papel" id="cargo" aria-live="polite" ref={caja}>
      {fase === 'dnia' ? <Haciendo />
        : fase === 'leyendo' ? <Leyendo />
        : !yo ? <Quien />
        : nota === 'fuera' && !yo.cargos ? <Fuera a={yo.a} alPublicar={alPublicar} />
        : sinCargo ? <PideTuits />
        : <TeToca alPublicar={alPublicar} />}
    </div>
  )
}
