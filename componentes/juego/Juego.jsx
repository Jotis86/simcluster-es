// El juego: sale la cara de alguien, le das un ministerio y pasa a la siguiente. También se nomina a quien falte
import { useEffect, useRef } from 'react'
import { arroba } from '../../lib/juego/textos.js'
import { usaJuego } from './almacen.js'
import { avisa } from './avisos.js'
import { suPagina } from './Ir.jsx'
import { MiGobierno } from './MiGobierno.jsx'
import { Ronda } from './Ronda.jsx'
import { RondaFin } from './RondaFin.jsx'
import { olvida, repasa, sale, turno } from './ronda.js'

export function Juego() {
  const j = usaJuego(), { a, empezada, vez } = turno.usa(), seccion = useRef(null)
  useEffect(() => repasa(arroba(new URLSearchParams(location.search).get('a') ?? '')), [j]) // ?a=arroba: con quién se empieza
  useEffect(() => olvida, [])

  function nomina(e) {
    e.preventDefault(); const campo = e.currentTarget.elements.nominar, x = arroba(campo.value)
    if (!x) return avisa('Escribe su arroba de X.')
    if (j.soyYo(x)) return avisa('No te puedes nominar. Pide que te voten.', suPagina(x), 'Ver mi página')
    campo.value = ''; campo.blur(); sale(j.persona(x)?.a ?? x)
    const { top } = seccion.current.getBoundingClientRect(); if (top < 0 || top > innerHeight * .4) seccion.current.scrollIntoView()
  }
  return (
    <section id="juego" className="juego" ref={seccion}>
      {empezada && (a ? <Ronda key={vez} a={a} /> : <RondaFin key={vez} />)}
      <div className="faltan">
        <form className="en-linea" onSubmit={nomina}>
          <label htmlFor="nominar">¿Falta alguien? Escribe su arroba</label>
          <input id="nominar" maxLength={60} required spellCheck={false} autoCapitalize="none" autoComplete="off" placeholder="@" />
          <button className="boton hueco">Nominar</button>
        </form>
        <MiGobierno />
      </div>
    </section>
  )
}
