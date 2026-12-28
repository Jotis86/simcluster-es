'use client'
// Lo que sale por encima de cualquier página: la tostada, el globo con detalles y la ventana de «Primero, tu DNIA»
import { useEffect, useLayoutEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { refresca, usaJuego } from './almacen.js'
import { avisos, cierraHoja } from './avisos.js'
import { globo } from './globo.js'
import { Fuera, Ir } from './Ir.jsx'

function Tostada() {
  const { texto, enlace, rotulo, visto } = avisos.usa(), Enlace = /^https/.test(enlace) ? Fuera : Ir
  return (
    <div id="tostada" className="tostada" role="status" hidden={!visto}>
      {texto}{enlace && <> <Enlace {...(Enlace === Ir ? { a: enlace } : { href: enlace })}>{rotulo}</Enlace></>}
    </div>
  )
}

function Globo() {
  const g = globo.usa(), ref = useRef(null)
  useLayoutEffect(() => { // encima del dedo, sin salirse de la pantalla
    if (!g) return
    const { width, height } = ref.current.getBoundingClientRect(), arriba = g.y - height - 14
    ref.current.style.left = `${Math.max(8, Math.min(innerWidth - width - 8, g.x - width / 2))}px`
    ref.current.style.top = `${arriba < 60 ? g.y + 20 : arriba}px`
  }, [g])
  return (
    <div id="globo" className="globo" ref={ref} hidden={!g}>
      {g?.filas.map((t, i) => i ? <span key={i}>{t}</span> : <b key={i}>{t}</b>)}
    </div>
  )
}

// La ventana tapa todo lo demás, así que la tostada y el globo van dentro mientras está abierta
function Hoja({ children }) {
  const { yo } = usaJuego(), ref = useRef(null)
  useEffect(() => { ref.current.showModal() }, [])
  return (
    <dialog className="hoja" ref={ref} onClose={cierraHoja} onClick={e => { if (e.target === ref.current) ref.current.close() }}>
      <h2>Primero, tu DNIA</h2>
      <p>{yo ? 'Para esto hay que saber que eres tú. Publica tu cargo en X y pega el enlace.' : 'Para esto hay que saber quién eres. Escribe tu arroba, mira qué cargo te toca y publícalo en X.'}</p>
      <p className="botones">
        <Ir className="boton" a="/dnia">{yo ? 'Ir a mi DNIA' : 'Sacarme el DNIA'}</Ir>
        <button type="button" className="boton hueco" onClick={() => ref.current.close()}>Ahora no</button>
      </p>
      {children}
    </dialog>
  )
}

export function Avisos() {
  const { hoja } = avisos.usa(), ruta = usePathname()
  useEffect(() => { // al abrir la web se pregunta cómo va todo, y al volver atrás se carga de nuevo
    refresca(); const vuelve = e => { if (e.persisted) location.reload() }
    addEventListener('pageshow', vuelve); return () => removeEventListener('pageshow', vuelve)
  }, [ruta])
  useEffect(() => { cierraHoja(); globo.pon(null) }, [ruta])
  const encima = <><Tostada /><Globo /></>
  return hoja ? <Hoja>{encima}</Hoja> : encima
}
