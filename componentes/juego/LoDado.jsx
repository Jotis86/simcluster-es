// En la página de una persona: darle un ministerio, ver los que le han dado o, cuando hay Gobierno, quién la nombró
import { Fragment, useEffect, useState } from 'react'
import { CARGOS, TODOS } from '../../lib/juego/datos.js'
import { suma } from '../../lib/juego/recuento.js'
import { cita, cuantos } from '../../lib/juego/textos.js'
import { PLAZO } from '../../lib/juego/tiempo.js'
import { tuits } from '../../lib/juego/tuits.js'
import { pide, refresca, usaJuego } from './almacen.js'
import { avisa } from './avisos.js'
import { Ir, IrA, suPagina } from './Ir.jsx'
import { tuitea } from './publicar.js'
import { Reparto } from './Reparto.jsx'

function QuienNombro({ a }) {
  const { persona, soyYo, votosA } = usaJuego(), tuyo = soyYo(a), votos = votosA(a), esta = !!persona(a), [nombran, ponNombran] = useState(null) // { cargo: { de: [arroba…], otros: cuántos sin dar su nombre } }
  useEffect(() => { if (esta) pide(`/api/votos?a=${a}`).then(r => ponNombran(r.nombran), e => avisa(e.message)) }, [a, esta])
  const l = TODOS.filter(c => nombran?.[c]).sort((x, y) => (votos[y] ?? 0) - (votos[x] ?? 0))
  return (
    <>
      <h2>{tuyo ? 'Quién te nombró' : `Quién nombró a @${a}`}</h2>
      {l.length > 0 ? (
        <ul className="nombraron">
          {l.map(c => {
            const { de, otros } = nombran[c]
            return (
              <li key={c}>
                <b>{CARGOS[c][0]}</b>
                <p>{de.map((x, i) => <Fragment key={x}>{i > 0 && ', '}<IrA a={x} /></Fragment>)}{de.length > 0 && otros > 0 && ' y '}{otros > 0 && `${cuantos(otros, 'persona', 'personas')} sin dar su nombre`}</p>
              </li>
            )
          })}
        </ul>
      ) : <p>{nombran || !esta ? `No ${tuyo ? 'te' : 'le'} llegó ningún voto.` : 'Mirando los sobres…'}</p>}
    </>
  )
}

const Contando = () => (
  <>
    <h2>Se están contando los votos</h2>
    <p>Cuando salga el Gobierno, aquí se verá quién nombró a quién.</p>
    <p><Ir className="boton" a="/">Ver el recuento</Ir></p>
  </>
)

function LosTuyos({ a, pendiente }) {
  const n = suma(usaJuego().votosA(a))
  return (
    <>
      <h2>{n ? 'Lo que te han dado' : 'Aún no te han dado nada'}</h2>
      <p>{n ? `Te ${n === 1 ? 'ha votado una persona' : `han votado ${n} personas`}. El ${PLAZO} verás quiénes son.` : pendiente ? 'Cuando sepas tu cargo, publícalo y pide votos.' : 'Publica tu nombramiento y pide votos.'}</p>
      <Reparto a={a} mira />
      <p className="botones"><Ir className="boton" a="/#juego">Repartir ministerios</Ir></p>
    </>
  )
}

function Darle({ a }) {
  const { miVoto, persona, yo } = usaJuego(), promesa = persona(a)?.f || '', dado = miVoto(a)
  return (
    <>
      <h2>¿Qué ministerio le das a @{a}?</h2>
      {promesa && <p>Promete: {cita(promesa)}</p>}
      <Reparto a={a} al={(c, e, respuesta) => respuesta.then(ok => { if (ok) refresca() })} />
      {dado && (
        <p className="botones">
          <button type="button" className="boton" onClick={() => tuitea(tuits.aviso(a, dado), suPagina(a))}>Decírselo en X</button>
          <Ir className="boton hueco" a="/#juego">Seguir con otra persona</Ir>
        </p>
      )}
      <p className="nota">El {PLAZO} @{a} verá {yo?.j ? 'qué ministerio le has dado.' : 'quién le ha votado. Tú sales como «sin dar su nombre», salvo que selles tu DNIA.'}</p>
    </>
  )
}

export function LoDado({ a, pendiente }) {
  const { abierto, hayGobierno, soyYo } = usaJuego()
  return (
    <div className="papel" id="reparte">
      {hayGobierno ? <QuienNombro key={a} a={a} /> : !abierto ? <Contando /> : soyYo(a) ? <LosTuyos a={a} pendiente={pendiente} /> : <Darle a={a} />}
    </div>
  )
}
