// Ganchos de React que usan varios componentes
import { useEffect, useRef, useState } from 'react'
import { fuentes } from '../../lib/juego/dibujo.js'
import { cajon } from './cajon.js'

const cargadas = cajon(false); let pedidas
// Si ya están las letras. Lo que se dibuja o se mide antes sale con otra letra, así que se espera a ellas
export function usaLetras() {
  useEffect(() => { pedidas ??= fuentes().then(() => cargadas.pon(true), () => cargadas.pon(true)) }, [])
  return cargadas.usa()
}
// Pasa a true cuando el elemento está cerca de verse, y ahí se queda
export function usaCerca(margen = '200px') {
  const ref = useRef(null), [cerca, ponCerca] = useState(false)
  useEffect(() => {
    const ojo = new IntersectionObserver(l => { if (l.some(e => e.isIntersecting)) { ojo.disconnect(); ponCerca(true) } }, { rootMargin: margen })
    ojo.observe(ref.current); return () => ojo.disconnect()
  }, [margen])
  return [ref, cerca]
}
// false la primera vez que se pinta. Con esto, lo que ya estaba al abrir la página no se anima y lo que llega después, sí
export function usaEstrenado() { const [ya, pon] = useState(false); useEffect(() => pon(true), []); return ya }

export const quieto = () => matchMedia('(prefers-reduced-motion:reduce)').matches
export const enfoca = (id, bloque = 'center') => document.getElementById(id)?.scrollIntoView({ behavior: quieto() ? 'instant' : 'smooth', block: bloque })
