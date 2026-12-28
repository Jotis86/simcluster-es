// La tarjeta de la portada: tu cargo, si ya has escrito tu arroba, y a quién le toca ministerio
import { CARGOS } from '../../lib/juego/datos.js'
import { ORDEN } from '../../lib/juego/recuento.js'
import { sal, usaJuego } from './almacen.js'
import { Cara } from './Cara.jsx'
import { Ir, suPagina } from './Ir.jsx'
import { PideArroba, QUE_LEEMOS } from './PideArroba.jsx'
import { turno } from './ronda.js'

const Asoma = ({ a, ir, children }) => <Ir className="asoma" a={ir}><Cara key={a} a={a} /><span>{children}</span></Ir>

function Recuento() {
  const { gobierno } = usaJuego(), c = ORDEN.findLast(c => gobierno?.[c]), a = gobierno?.[c]?.[0]
  return (
    <>
      <h2>Se están contando los votos</h2>
      {a ? <Asoma a={a} ir={suPagina(a)}><b>@{a}</b> se queda con {CARGOS[c][2]}.</Asoma> : <p>El primer cargo sale en menos de un minuto.</p>}
    </>
  )
}

function Tuyo() {
  const { hayGobierno, puesto, sinCargo, yo } = usaJuego(), p = puesto(yo.a)
  return (
    <>
      <h2>@{yo.a}</h2>
      {sinCargo
        ? <p>Falta leer tus tuits para saber qué cargo te toca.</p>
        : <p><b>{p.titulo}</b>. {p.dice}.{!yo.j && ' Al publicarlo tienes escaño.'}</p>}
      <p className="botones">
        {yo.j
          ? <><Ir className="boton amarillo" a={suPagina(yo.a)}>{hayGobierno && p.c ? 'Ver quién me nombró' : 'Ver mi nombramiento'}</Ir><Ir className="boton hueco" a="/dnia">Mi DNIA</Ir></>
          : <Ir className="boton amarillo" a="/dnia">{sinCargo ? 'Ver mi cargo' : 'Sellar mi DNIA'}</Ir>}
        <button type="button" className="enlace" onClick={sal}>{yo.j ? 'Cerrar sesión' : `No soy @${yo.a}`}</button>
      </p>
    </>
  )
}

export function Hoy() {
  const { abierto, hayGobierno, lee, yo } = usaJuego(), sale = turno.usa(t => t.a)
  if (!abierto && !hayGobierno) return <article className="hoy"><Recuento /></article>
  return (
    <article className="hoy">
      {yo ? <Tuyo /> : (
        <>
          <h2>{hayGobierno ? '¿Qué cargo te ha tocado?' : '¿Qué cargo te toca?'}</h2>
          <PideArroba />
          {lee && <p className="nota">{QUE_LEEMOS}</p>}
        </>
      )}
      {abierto && sale && <Asoma a={sale} ir="/#juego">¿Qué ministerio le das a <b>@{sale}</b>?</Asoma>}
    </article>
  )
}
