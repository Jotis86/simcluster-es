// Lo que puede hacer en su página cada persona con lo suyo: sellar el DNIA, prometer algo, cambiar de cargo o retirarse
import { useState } from 'react'
import { en } from '../../lib/juego/config.js'
import { tuits } from '../../lib/juego/tuits.js'
import { apunta, haz, miraA, pide, refresca, sal, usaJuego } from './almacen.js'
import { avisa } from './avisos.js'
import { Ir } from './Ir.jsx'
import { PegaEnlace } from './PegaEnlace.jsx'
import { tuitea } from './publicar.js'
import { Sello } from './Sello.jsx'

const Enlace = lo => <button type="button" className="enlace" {...lo} />

function Promesa() {
  const { yo } = usaJuego(), [mandando, ponMandando] = useState(false)
  async function promete(e) {
    e.preventDefault(); const promesa = e.currentTarget.elements.promesa.value.trim(); ponMandando(true)
    try { await apunta({ promesa }); avisa(promesa ? 'Prometido.' : 'Sin promesa, entonces.') } catch (x) { avisa(x.message) }
    ponMandando(false)
  }
  return (
    <>
      <h2>Tu promesa</h2>
      <p>La gente la lee cuando sale tu cara y tiene que darte un ministerio.</p>
      <form className="en-linea" onSubmit={promete}>
        <label htmlFor="promesa">Qué harás con el cargo</label>
        <input id="promesa" maxLength={90} defaultValue={yo.f || ''} placeholder="Habrá salsa mixta en todos los meetups." autoComplete="off" />
        <button className="boton" disabled={mandando}>Prometerlo</button>
      </form>
    </>
  )
}

// Para retirarse desde un navegador que no ha confirmado la arroba. codigo: el que tiene que llevar el tuit
function Retirarse({ a, codigo, alRetirarse, alQuedarse }) {
  return (
    <>
      <h2>Retirarte</h2>
      <p>Publica desde @{a} un tuit que diga que no quieres cargo y pega aquí el enlace. Se pide para que nadie pueda retirar a otra persona. Después lo puedes borrar.</p>
      <p><button type="button" className="boton" onClick={() => tuitea(tuits.no(codigo))}>Publicar en X</button></p>
      <PegaEnlace al={url => pide('/api/padron', { arroba: a, url, retira: true }).then(alRetirarse)} />
      <p><Enlace onClick={alQuedarse}>Mejor me quedo</Enlace></p>
    </>
  )
}

function Tuyo({ a, irse }) {
  const { abierto, sinCargo, yo } = usaJuego()
  const otro = () => apunta({ cual: (yo.cual + 1) % yo.cargos.length }).catch(e => avisa(e.message))
  return (
    <>
      {!yo.j ? !sinCargo && <Sello /> : abierto && <Promesa />}
      <p className="sueltos">
        <Ir a="/dnia">Ver mi DNIA</Ir>
        {yo.cargos?.length > 1 && abierto && <Enlace onClick={otro}>Prefiero otro cargo</Enlace>}
        <Enlace onClick={sal}>{yo.j ? 'Cerrar sesión' : `No soy @${a}`}</Enlace>
        {irse}
      </p>
    </>
  )
}

export function LoSuyo({ a }) {
  const { persona, soyYo, yo } = usaJuego(), [codigo, ponCodigo] = useState(''), tuyo = soyYo(a)
  const seHaIdo = () => { if (tuyo) sal(); else location.assign(en()) } // quien retira otra cuenta suya no pierde la que tenga abierta
  // Si este navegador ya ha confirmado la arroba, basta con decirlo. Si no, lo dice un tuit
  async function retirate() {
    try {
      if (!tuyo || !yo.j) return ponCodigo((await pide('/api/entrar', { arroba: a, leer: false })).codigo)
      if (!confirm(`¿Retirar a @${a}? Se borran tu escaño y tus votos, y nadie podrá volver a nominarte.`)) return
      await pide('/api/padron', { retira: true }); seHaIdo()
    } catch (e) { avisa(e.message) }
  }
  async function quita() { if (confirm(`¿Quitar a @${a}? No podrá volver.`) && await haz('/api/padron', { quita: a })) { await refresca(); location.assign(en()) } }
  const irse = <Enlace onClick={retirate}>No quiero salir aquí</Enlace>

  let que = null
  if (yo?.mod && !tuyo && persona(a)) que = <p><Enlace onClick={quita}>Quitar a @{a} del padrón</Enlace></p>
  else if (codigo) que = <Retirarse a={a} codigo={codigo} alRetirarse={seHaIdo} alQuedarse={() => ponCodigo('')} />
  else if (tuyo) que = <Tuyo a={a} irse={irse} />
  else if (!yo?.j) que = (
    <>
      <h2>¿Eres @{a}?</h2>
      <p>Mira qué cargo te toca según lo que tuiteas.</p>
      <p className="sueltos"><button type="button" className="boton hueco" onClick={() => miraA(a)}>Sí, soy yo</button>{irse}</p>
    </>
  )
  return <div id="suyo" className="suyo">{que}</div>
}
