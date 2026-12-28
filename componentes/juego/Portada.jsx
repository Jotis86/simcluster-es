'use client'
// La portada: tu arroba, el mapa, dar ministerios, cómo va el Gobierno y el Congreso
import { useEffect } from 'react'
import { PLAZO } from '../../lib/juego/tiempo.js'
import { usaJuego, usaPulso } from './almacen.js'
import { Congreso } from './Congreso.jsx'
import { Gobierno } from './Gobierno.jsx'
import { Hoy } from './Hoy.jsx'
import { Juego } from './Juego.jsx'
import { Mapa } from './Mapa.jsx'
import { Pagina } from './Pagina.jsx'
import { Provincia } from './Provincia.jsx'
import { Regalo } from './Regalo.jsx'
import { Teletipo } from './Teletipo.jsx'
import { usaProvinciaDeLaDireccion } from './mirada.js'

const entrada = ({ abierto, hayGobierno }) => hayGobierno ? 'El país de la gente de tech e IA de España ya tiene Gobierno. Lo ha elegido su gente.'
  : abierto ? `El ${PLAZO}, el país de la gente de tech e IA de España estrena Gobierno. Los ministerios los das tú.`
  : 'Se han cerrado las urnas. Los cargos van saliendo de uno en uno.'

export function Portada() {
  const j = usaJuego(), mirada = usaProvinciaDeLaDireccion()
  usaPulso(4)
  // Casi todo se rellena cuando contesta el servidor, así que al entrar con #ancla hay que volver a bajar hasta ella
  useEffect(() => { if (j.listo && location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }) }, [j.listo])
  return (
    <Pagina clase="inicio">
      <section className="portada">
        <h1>República del&nbsp;Simcluster</h1>
        <div className="saludo">
          <p className="entrada">{entrada(j)}</p>
          <Hoy />
        </div>
        <Mapa />
        <div className="lado" id="lado">
          {j.abierto && !mirada && <Teletipo />}
          <article id="ficha" aria-live="polite" hidden={!mirada}>{mirada && <Provincia key={mirada} id={mirada} />}</article>
        </div>
      </section>
      {j.abierto && <Juego />}
      <Gobierno />
      <Congreso />
      <Regalo />
    </Pagina>
  )
}
