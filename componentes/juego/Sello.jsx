// Lo que falta entre ver tu cargo y tenerlo. al: qué se hace después de sellar
import { confirma, usaJuego } from './almacen.js'
import { avisa } from './avisos.js'
import { PegaEnlace } from './PegaEnlace.jsx'

export function Sello({ al }) {
  const { abierto, persona, yo } = usaJuego()
  async function sella(url) {
    const v = await confirma(url); document.activeElement?.blur(); avisa(`DNIA sellado. Tienes el escaño n.º ${v.n}.`); al?.(v)
  }
  return (
    <>
      <h2>Falta el sello</h2>
      <p>{persona(yo.a)?.j
        ? 'Este DNIA ya está sellado en otro navegador. Si es el tuyo, publica tu cargo y pega el enlace para tenerlo también aquí.'
        : `Publica tu cargo en X y pega aquí el enlace. Con eso tienes escaño${abierto ? ', sales en el mapa y la gente te puede dar un ministerio' : ' y sales en el mapa'}.`}</p>
      <PegaEnlace al={sella} />
    </>
  )
}
