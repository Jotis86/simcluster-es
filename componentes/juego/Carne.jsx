// El dibujo del DNIA, con lo que se sabe de ti hasta el momento
import { useEffect } from 'react'
import { dnia } from '../../lib/juego/dibujo.js'
import { usaJuego } from './almacen.js'
import { usaFoto } from './fotos.js'
import { usaLetras } from './ganchos.js'
import { tramite } from './tramite.js'

export function Carne({ lienzo }) {
  const { provincias, puesto, sinCargo, tuyo, yo } = usaJuego(), { tapado } = tramite.usa(), foto = usaFoto(yo?.a), letras = usaLetras()
  const cargo = yo && (sinCargo ? 'Pendiente de tus tuits' : puesto(yo.a).titulo)
  const datos = JSON.stringify({ ...tuyo.dnia, arroba: yo?.a ?? '', numero: yo?.n, jura: yo?.j, cargo, sinSitio: !yo?.p }) // en texto, para repintar solo si cambia algo
  useEffect(() => {
    if (!letras) return
    const t = requestAnimationFrame(() => dnia(lienzo.current, { ...JSON.parse(datos), foto: foto ?? null, ...tapado }, provincias))
    return () => cancelAnimationFrame(t)
  }, [lienzo, datos, foto, tapado, provincias, letras])
  return <canvas id="cv-dnia" ref={lienzo} width="1600" height="1000" role="img" aria-label="Tu DNIA" />
}
