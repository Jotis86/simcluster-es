'use client'
// La página de cada persona, /u/arroba: su nombramiento, lo que le ha dado la gente y, si es la tuya, cambiar de cargo, prometer algo o retirarte
import { useEffect, useRef } from 'react'
import { nombramiento } from '../../lib/juego/carteles.js'
import { CARGOS } from '../../lib/juego/datos.js'
import { tuits } from '../../lib/juego/tuits.js'
import { usaJuego, usaPulso } from './almacen.js'
import { usaFoto } from './fotos.js'
import { usaLetras } from './ganchos.js'
import { Fuera, Ir, suPagina } from './Ir.jsx'
import { LoDado } from './LoDado.jsx'
import { LoSuyo } from './LoSuyo.jsx'
import { Pagina } from './Pagina.jsx'
import { baja, publica } from './publicar.js'

// Lo que es, dicho en una frase o dos. p: su puesto, que sale de vista.js
function resumen({ abierto, hayGobierno }, p, tuyo) {
  if (p.propio) {
    const cargo = tuyo ? 'Tu cargo sale de tus tuits.' : 'Su cargo sale de sus tuits.'; if (!abierto) return cargo
    return p.c ? `${cargo} La gente ${tuyo ? 'te' : 'le'} quiere en ${CARGOS[p.c][2]}, con ${p.votos}.` : `${cargo} El ministerio ${tuyo ? 'te' : 'se'} lo da la gente.`
  }
  if (p.c && hayGobierno) return `En el Gobierno del Simcluster ${tuyo ? 'te toca' : 'tiene'} ${p.frase}.`
  if (p.c) return `${tuyo ? 'Vas' : 'Va'} para ${p.frase}, con ${p.dice}.`
  return `De momento ${tuyo ? 'eres' : 'es'} ${p.titulo}.${abierto ? ` Para un ministerio ${tuyo ? 'te' : 'le'} tienen que votar.` : ''}`
}

function Nombramiento({ lienzo, a, titulo, dice, firme }) {
  const foto = usaFoto(a), letras = usaLetras()
  useEffect(() => { if (letras) nombramiento(lienzo.current, { a, titulo, dice, firme }, foto) }, [lienzo, a, titulo, dice, firme, foto, letras])
  return <canvas id="cv" ref={lienzo} width="1600" height="900" role="img" aria-label={`Nombramiento de @${a}: ${titulo}. ${dice}.`} />
}

// de, cargo y porque los trae del servidor la página
export function Persona({ de, cargo, porque }) {
  const j = usaJuego(), lienzo = useRef(null)
  usaPulso(5)
  const tuyo = j.soyYo(de), a = j.persona(de)?.a ?? (tuyo ? j.yo.a : de), p = j.puesto(a, { cargo, porque })
  const pendiente = tuyo && j.sinCargo // es tu página y nadie ha leído aún tus tuits
  const cartel = pendiente ? { titulo: 'Cargo pendiente', dice: 'Faltan tus tuits' } : { titulo: p.titulo, dice: p.dice }

  const enseña = () => publica(lienzo.current, `${a}-simcluster.png`, tuyo ? tuits.mio(j, p) : tuits.suyo(j, a, p), j.hayGobierno ? 'El Gobierno entero' : tuyo ? 'Vótame aquí' : 'Vota aquí', suPagina(a))
  return (
    <Pagina clase={`persona${tuyo ? ' tuya' : ''}`}>
      <section className="dos">
        <div className="carne">
          <h1 style={{ '--n': a.length + 1 }}>@{a}</h1>
          <p className="entrada">{pendiente ? 'Tu cargo sale de tus tuits y todavía no los hemos leído.' : resumen(j, p, tuyo)}</p>
          <Nombramiento lienzo={lienzo} a={a} {...cartel} firme={!pendiente && (!!p.c || p.propio)} />
          <p className="botones" id="mandos">
            {pendiente ? <Ir className="boton amarillo" a="/dnia">Ver mi cargo</Ir> : (
              <>
                <button type="button" className="boton amarillo" onClick={enseña}>Publicar en X</button>
                <button type="button" className="boton hueco" onClick={() => baja(lienzo.current, `${a}-simcluster.png`)}>Descargar</button>
              </>
            )}
            {!tuyo && <Fuera className="boton hueco" href={`https://x.com/${a}`}>Su perfil en X</Fuera>}
          </p>
          <LoSuyo a={a} />
        </div>
        <LoDado a={a} pendiente={pendiente} />
      </section>
    </Pagina>
  )
}
