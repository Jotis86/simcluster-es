'use client'
// El buzón de ideas para la web. Quien es de la moderación y ha sellado su DNIA ve debajo lo que ha llegado
import { useEffect, useRef, useState } from 'react'
import { CONFIG } from '../../lib/juego/config.js'
import { arroba, cuantos, num } from '../../lib/juego/textos.js'
import { guardaIdea, pide, usaJuego } from './almacen.js'
import { Buzon } from './Buzon.jsx'
import { Ir } from './Ir.jsx'
import { Pagina } from './Pagina.jsx'
import { Recogida } from './Recogida.jsx'

const { largo } = CONFIG.ideas

function Formulario({ alMandar }) {
  const { tuyo: { idea }, yo } = usaJuego(), quedan = largo - idea.length, [mandando, ponMandando] = useState(false), [error, ponError] = useState('')
  async function manda(e) {
    e.preventDefault(); const { signo, de } = e.currentTarget.elements, cuerpo = { idea: idea.trim(), signo: signo.value, de: arroba(de.value), arroba: undefined }
    ponMandando(true); ponError('')
    try { const { id } = await pide('/api/ideas', cuerpo); guardaIdea(''); alMandar({ id, signo: cuerpo.signo, de: cuerpo.de }) } catch (x) { ponError(x.message); ponMandando(false) }
  }
  return (
    <form autoComplete="off" onSubmit={manda}>
      <fieldset className="signos ancho">
        <legend className="oculto">Tu idea es para</legend>
        <label className="mas"><input type="radio" name="signo" value="+" defaultChecked /><b aria-hidden="true">+</b>Añadir algo</label>
        <label className="menos"><input type="radio" name="signo" value="-" /><b aria-hidden="true">−</b>Quitar o arreglar</label>
      </fieldset>
      <div className="campo ancho">
        <label htmlFor="idea">Tu idea</label>
        <textarea id="idea" rows={6} required maxLength={largo} placeholder="Estaría bien que…" aria-describedby="quedan" value={idea} onChange={e => guardaIdea(e.target.value)} />
        <p className="nota" id="quedan" hidden={quedan > 150}>Te {quedan === 1 ? 'queda' : 'quedan'} {cuantos(quedan, 'carácter', 'caracteres')}.</p>
      </div>
      <div className="campo ancho">
        <label htmlFor="de">Tu arroba en X, si quieres</label>
        <input key={yo?.a} id="de" maxLength={16} autoCapitalize="none" spellCheck={false} placeholder="@" aria-describedby="de-nota" defaultValue={yo?.a ?? ''} />
        <p className="nota" id="de-nota">Para poder contestarte.</p>
      </div>
      <p className="error ancho" role="alert">{error}</p>
      <p className="ancho"><button className="boton" disabled={mandando}>Echarla al buzón</button></p>
    </form>
  )
}

function Enviada({ id, de, alOtra }) {
  const titulo = useRef(null)
  useEffect(() => titulo.current.focus({ preventScroll: true }), [])
  return (
    <>
      <h2 ref={titulo} tabIndex={-1}>Ya está en el buzón</h2>
      <p>Es la idea n.º {num(id)}. Gracias{de && `, @${de}`}.</p>
      <p className="botones"><button type="button" className="boton" onClick={alOtra}>Mandar otra</button><Ir className="boton hueco" a="/#juego">Repartir ministerios</Ir></p>
    </>
  )
}

export function Ideas() {
  const [enviada, ponEnviada] = useState(null), [ultima, ponUltima] = useState(null) // { id, signo, de }
  const otra = () => { ponEnviada(null); requestAnimationFrame(() => document.getElementById('idea').focus()) }
  return (
    <Pagina clase="ideas" aqui="/ideas">
      <section className="ventanilla">
        <div className="pregunta">
          <h1>¿Qué le falta al&nbsp;país?</h1>
          <p className="entrada">Cuéntame qué añadirías o qué quitarías de esta web. Lo leo yo, <a href="https://x.com/jgarcelan">@jgarcelan</a>, y no se publica.</p>
        </div>
        <div className="papel">
          {!enviada && <Formulario alMandar={i => { ponEnviada(i); ponUltima(i) }} />}
          <div className="enviada" role="status">{enviada && <Enviada {...enviada} alOtra={otra} />}</div>
        </div>
        <Buzon carta={ultima} />
      </section>
      <Recogida ultima={ultima?.id} />
    </Pagina>
  )
}
