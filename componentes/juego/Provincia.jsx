// La ficha de una provincia: cómo se llama, quién vive y mudarse
import { useEffect, useRef } from 'react'
import { GEO } from '../../lib/comun/geo.js'
import { CARGOS } from '../../lib/juego/datos.js'
import { cuantos } from '../../lib/juego/textos.js'
import { apunta, quiereVivirEn, usaJuego } from './almacen.js'
import { avisa, sacaDnia } from './avisos.js'
import { DeNumero, IrA } from './Ir.jsx'
import { miraProvincia } from './mirada.js'
import { traeNombres } from './nombres.js'
import { tuitea } from './publicar.js'
import { Toponimia } from './Toponimia.jsx'

function Vecinos({ gente }) {
  const { puesto, soyYo } = usaJuego(), ministerio = a => { const { c } = puesto(a); return c ? CARGOS[c][1] : '' }
  return (
    <>
      <h3>{gente.length ? cuantos(gente.length, 'persona', 'personas') : 'Aquí no vive nadie'}</h3>
      {gente.length > 0 && (
        <ul className="vecindario">
          {gente.slice(0, 12).map(({ a }) => <li key={a}>{soyYo(a) ? <b>Tú</b> : <IrA a={a} />}<span>{ministerio(a)}</span></li>)}
        </ul>
      )}
      {gente.length > 12 && <p className="nota">Y {gente.length - 12} más.</p>}
    </>
  )
}

function Mudanza({ id, nombre }) {
  const { yo } = usaJuego(), mudando = useRef(false)
  if (yo?.j && yo.p === id) return null
  async function muda() {
    if (mudando.current) return
    mudando.current = true
    try { await apunta({ provincia: id }); avisa(`Ya vives en ${nombre}.`) } catch (e) { avisa(e.message) }
    mudando.current = false
  }
  function empadrona() { if (yo) apunta({ provincia: id }); else quiereVivirEn(id); sacaDnia() }
  return <p>{yo?.j ? <button type="button" className="enlace" onClick={muda}>Mudarme aquí</button> : <button type="button" className="boton" onClick={empadrona}>Empadronarme aquí</button>}</p>
}

export function Provincia({ id }) {
  const { gente, provincias } = usaJuego(), [nombre, frase, , autor] = provincias[id], viven = gente.filter(g => g.p === id)
  useEffect(() => { // los votos de los nombres, mientras se mira
    traeNombres(); const t = setInterval(() => { if (!document.hidden) traeNombres() }, 45e3); return () => clearInterval(t)
  }, [])
  const busca = () => tuitea(`¿Quién vive en ${nombre}? ${viven.length ? `Ya somos ${viven.length} en la República del Simcluster` : 'Está por repoblar en la República del Simcluster'}.`, `/p/${id}`)
  return (
    <>
      <p><button type="button" className="enlace" onClick={() => miraProvincia()}>Cerrar</button></p>
      <h2>{nombre}</h2>
      <p>Antes, {GEO[id].n}. {autor ? <>El nombre es de <DeNumero n={autor} />.</> : frase}</p>
      <section>
        <Vecinos gente={viven} />
        <Mudanza id={id} nombre={nombre} />
        <p><button type="button" className="enlace" onClick={busca}>Buscar vecinos en X</button></p>
      </section>
      <Toponimia id={id} />
    </>
  )
}
