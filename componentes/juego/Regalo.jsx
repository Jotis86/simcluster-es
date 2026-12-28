import { useEffect, useRef } from 'react'
import { C, prepara, sello } from '../../lib/juego/dibujo.js'
import { usaLetras } from './ganchos.js'
import { Ir } from './Ir.jsx'

export function Regalo() {
  const lienzo = useRef(null), letras = usaLetras()
  useEffect(() => { if (letras) sello(prepara(lienzo.current, 640, 640), 320, 320, 318, '#fff', C.bosque) }, [letras])
  return (
    <section className="regalo">
      <canvas id="sello" ref={lienzo} width="640" height="640" role="img" aria-label="Sello de la República del Simcluster" />
      <h2>Este país es un regalo</h2>
      <p>Entré en esta comunidad con Escaño Abierto, que después se integró en Reforma Digital. Quería acabar el año devolviendo algo, y aquí está. Gracias por el año. <a href="https://x.com/jgarcelan">@jgarcelan</a></p>
      <p className="botones"><Ir className="boton" a="/ideas">Mandar una idea</Ir></p>
    </section>
  )
}
