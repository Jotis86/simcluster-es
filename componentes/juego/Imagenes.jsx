'use client'
// Solo en local: dibuja las imágenes que se guardan en el repositorio y las escribe en su sitio
import { useState } from 'react'
import { en } from '../../lib/juego/config.js'
import { fuentes } from '../../lib/juego/dibujo.js'
import { LAMINAS } from '../../lib/juego/laminas.js'
import { Pagina } from './Pagina.jsx'

const enPng = cv => new Promise(ya => cv.toBlob(ya, 'image/png'))

export function Imagenes() {
  const [dice, ponDice] = useState(''), [ocupado, ponOcupado] = useState(false), todas = Object.entries(LAMINAS)

  async function guarda() {
    ponOcupado(true)
    try {
      await fuentes(); const cv = document.createElement('canvas')
      for (const [i, [fichero, dibuja]] of todas.entries()) {
        ponDice(`Guardando ${fichero}, ${i + 1} de ${todas.length}.`); dibuja(cv)
        const r = await fetch(en(`/imagenes/guarda?f=${fichero}`), { method: 'POST', headers: { 'content-type': 'image/png' }, body: await enPng(cv) })
        if (!r.ok) throw new Error(`No se ha podido guardar ${fichero}.`)
      }
      ponDice('Guardadas. Mira con git qué ha cambiado.')
    } catch (e) { ponDice(e.message) }
    ponOcupado(false)
  }

  return (
    <Pagina clase="ideas">
      <section className="ventanilla">
        <div className="pregunta">
          <h1>Imágenes</h1>
          <p className="entrada">La de compartir la web, la de cada provincia y la lámina del mapa. Se escriben encima de las que hay en el repositorio.</p>
        </div>
        <div className="papel">
          <p><button type="button" className="boton" disabled={ocupado} onClick={guarda}>Dibujar y guardar las {todas.length}</button></p>
          <p role="status">{dice}</p>
        </div>
      </section>
    </Pagina>
  )
}
