// Los papelitos de cuando se forma Gobierno. Va directo al body para que tape toda la página
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { quieto } from './ganchos.js'

const COLORES = ['#cf2232', '#1a8f5a', '#fff', '#8ccba6'], DURA = 2600
const papelito = (_, i) => ({ x: innerWidth / 2 + (Math.random() - .5) * 240, y: innerHeight * .45, a: (Math.random() - .5) * 17, b: -7 - Math.random() * 13, g: Math.random() * 6, w: 7 + Math.random() * 9, c: COLORES[i % 4] })
function pinta(x, p) {
  p.x += p.a; p.y += p.b; p.b += .42; p.a *= .985; p.g += .16
  x.save(); x.translate(p.x, p.y); x.rotate(p.g); x.scale(1, Math.cos(p.g * 1.7)); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.w / 3, p.w, p.w * .66); x.restore()
}

export function Confeti() {
  const lienzo = useRef(null), [acabado, ponAcabado] = useState(false)
  useEffect(() => {
    if (quieto()) return ponAcabado(true)
    const cv = lienzo.current, x = cv.getContext('2d'), papelitos = Array.from({ length: 150 }, papelito); cv.width = innerWidth; cv.height = innerHeight
    let inicio, turno = requestAnimationFrame(function sigue(t) {
      inicio ??= t; x.clearRect(0, 0, cv.width, cv.height); papelitos.forEach(p => pinta(x, p))
      if (t - inicio < DURA) turno = requestAnimationFrame(sigue); else ponAcabado(true)
    })
    return () => cancelAnimationFrame(turno)
  }, [])
  return acabado ? null : createPortal(<canvas className="confeti" ref={lienzo} />, document.body)
}
