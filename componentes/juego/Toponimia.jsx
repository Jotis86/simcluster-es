// Cómo se llama una provincia: los nombres propuestos, votar uno y proponer otro
import { CONFIG } from '../../lib/juego/config.js'
import { PROVINCIAS } from '../../lib/juego/datos.js'
import { num } from '../../lib/juego/textos.js'
import { apuntaNombre, haz, usaJuego } from './almacen.js'
import { deQuien } from './Ir.jsx'
import { nombres } from './nombres.js'

const NADA = { de_siempre: 0, lista: [] }

export function Toponimia({ id }) {
  const j = usaJuego(), { yo } = j, { de_siempre, lista } = nombres.usa()?.[id] ?? NADA, elegido = j.tuyo.nombres[id]
  const mio = yo?.j && lista.find(l => l.n === yo.n)
  // Lo que se manda, con la provincia puesta. Devuelve los nombres como han quedado, o null si no se ha podido
  const manda = async que => { const r = await haz('/api/nombres', { provincia: id, ...que }); if (r) nombres.pon(r); return r }
  const vota = async cual => { if (await manda({ vota: cual })) apuntaNombre(id, cual) }
  const retira = cual => manda({ quita: cual })
  async function propone(e) {
    e.preventDefault(); const campo = e.currentTarget.elements['nuevo-nombre'], r = await manda({ propone: campo.value })
    if (r) { apuntaNombre(id, r[id].lista.find(l => l.n === yo.n)?.id); campo.value = '' }
  }
  const opcion = (cual, nombre, votos, de) => (
    <li key={cual}>
      <button type="button" className="nombre" aria-pressed={elegido === cual} onClick={() => vota(cual)}><span>{nombre}{de && <small>de {de}</small>}</span><b>{num(votos)}</b></button>
      {cual > 0 && yo?.mod && <button type="button" className="enlace" onClick={() => retira(cual)}>Retirar</button>}
    </li>
  )
  return (
    <section>
      <h3>¿Cómo se llama?</h3>
      <p className="nota">Con {CONFIG.nombres.minimo} votos, el más votado sale en el mapa.</p>
      <ul>
        {lista.slice(0, 6).map(l => opcion(l.id, l.x, l.votos, deQuien(j, l.n)))}
        {opcion(0, PROVINCIAS[id][0], de_siempre)}
      </ul>
      {mio
        ? <p><button type="button" className="enlace" onClick={() => retira(mio.id)}>Retirar el mío</button></p>
        : (
          <form className="en-linea" onSubmit={propone}>
            <label htmlFor="nuevo-nombre">Proponer otro</label>
            <input id="nuevo-nombre" maxLength={20} required autoComplete="off" />
            <button className="boton hueco">Proponer</button>
          </form>
        )}
    </section>
  )
}
