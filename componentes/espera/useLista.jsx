// Todo lo que pasa en la portada: apuntarse, sacar el cargo, sellar el DNIA y quitarse. Los componentes solo pintan lo que sale de aquí
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { WEB } from '../../lib/espera/web.js'
import { mismaArroba, pide, yo } from './sesion.js'

export const NOTAS = {
  alta: 'Una IA de OpenAI lee tuits públicos tuyos para darte el cargo y no los guardamos. Sales en el mapa con tu foto y tu cargo, y cualquiera puede ver tu DNIA.',
  cargo: 'En X, pulsa compartir en el tuit y copia el enlace. Lo lee una IA de OpenAI y no lo guardamos.',
  sello: 'El tuit demuestra que la cuenta es tuya. Al sellar, nadie más puede cambiar tu DNIA y este navegador te reconoce.',
}
const NO = 'No se ha podido guardar. Prueba otra vez.', NOLEE = 'No se ha podido leer. Prueba otra vez.'
const FALLOS = {
  arroba: 'Escribe una arroba de X: letras, números y guion bajo, hasta 15.',
  provincia: 'Elige tu provincia.',
  tope: 'Desde esta conexión ya se ha apuntado mucha gente hoy. Prueba mañana.',
}
const FALLOS_CARGO = { cargo: 'De ese tuit no ha salido ningún cargo. Prueba con otro.', tope: 'Hoy ya se han leído muchos tuits. Prueba mañana.' }
const FALLOS_SELLO = { tope: 'Hoy ya se han mirado muchos tuits. Prueba mañana.', clave: 'Escribe otra vez tu arroba y vuelve a contarlo en X.' }
const PRIMER_DIA = Date.UTC(2026, 11, 27, 12) // quien se apuntó ese día no tiene guardada la fecha

// ajena: el DNIA de otra persona, si se llega desde el enlace de su tuit
export function useLista(ajena) {
  // r: lo último que ha dicho el servidor de ti. Sin r, este navegador no sabe quién eres.
  // { a: arroba, n: número, t: cuándo, k: [cargo, por qué], p: provincia, m: sale en el mapa, j: sellado, ya: está en la lista pero no se sabe si es tuya,
  //   sitio: le falta la provincia, ver: su enlace, marca: la de este navegador, otro: hay más propuestas, quedan: tuits que puede pegar, busca: faltan por buscar los suyos }
  const [r, ponR] = useState(null), actual = useRef(null)
  const [otra, ponOtra] = useState(ajena), [conocida, ponConocida] = useState(false) // conocida: miras el DNIA de otra persona y ya tienes el tuyo
  const [borrador, ponBorrador] = useState({}) // lo que enseña el DNIA mientras escribes o esperas: { arroba, provincia, cargo }
  const [avisos, ponAvisos] = useState({}), avisa = (donde, texto, mal = false) => ponAvisos(a => ({ ...a, [donde]: texto && { texto, mal } }))
  const [cabeza, ponCabeza] = useState('') // lo que sale en lugar del cargo mientras se busca o si falla
  const [dicho, ponDicho] = useState(null)
  const [contado, ponContado] = useState(false) // si ya ha pulsado «Contarlo en X»
  const [abierto, abre] = useState('') // el formulario que se ha abierto a mano: sitio o cargo
  const [golpe, ponGolpe] = useState(0) // cada vez que sube, se estampa el sello
  const [ocupado, ponOcupado] = useState(false), enMarcha = useRef(false)

  // El foco se pone después de pintar, cuando ya existe a dónde llevarlo
  const [foco, enfoca] = useState(null)
  useEffect(() => { if (foco) document.getElementById(foco.id)?.focus({ preventScroll: !foco.baja }) }, [foco])

  // ---------- Cambios de estado
  function lleva(q) { // lo que contesta el servidor se suma a lo que había
    const n = { ...actual.current, ...q }; actual.current = n; yo(n)
    ponR(n); ponBorrador({}); ponCabeza(''); abre(''); ponAvisos({})
  }
  function entra(n, nueva) {
    actual.current = null; lleva(n); ponOtra(null); ponContado(false); ponDicho(null)
    if (ajena) history.replaceState(null, '', '/')
    if (nueva) { ponGolpe(g => g + 1); enfoca({ id: 'puesto', mira: true }); if (n.busca) buscaMios() }
  }
  function sale(texto) {
    actual.current = null; yo(null)
    ponR(null); ponBorrador({}); ponDicho(null); ponAvisos({ alta: { texto } }); enfoca({ id: 'arroba' })
  }
  // Mientras se espera al servidor no se puede pulsar nada más. Si al volver ya no eres la misma persona, no se hace nada
  async function espera(metodo, datos, luego) {
    const a = actual.current?.a; enMarcha.current = true; ponOcupado(true)
    let q = [false, {}]; try { q = await pide(metodo, { ...(a && { arroba: a }), ...datos }) } catch { /* sin red */ }
    enMarcha.current = false; ponOcupado(false)
    if (actual.current?.a === a) return luego(...q)
  }

  // ---------- Lo que se puede hacer
  const apunta = (arroba, provincia) => {
    const falta = !arroba.trim() ? 'arroba' : !provincia && 'provincia'
    if (falta) { avisa('alta', FALLOS[falta], true); return enfoca({ id: falta, baja: true }) }
    return espera('POST', { arroba, provincia }, (ok, q) => ok ? entra({ ...q, t: q.t ?? Date.now() }, true) : avisa('alta', FALLOS[q.error] ?? NO, true))
  }
  // Pide un cargo y lo sella. mientras: lo que pone el DNIA hasta que llega
  const consigue = (que, mientras, bien, mal) => {
    if (mientras) ponBorrador({ cargo: mientras })
    return espera('PUT', que, (ok, q) => {
      if (!ok || !q.k) { ponBorrador({}); return mal(q) }
      lleva({ ...q, busca: false }); ponGolpe(g => g + 1); bien?.()
    })
  }
  function buscaMios() { // al apuntarte se buscan tuits tuyos; si no sale nada, se pide el enlace de uno
    ponCabeza('Buscando tuits públicos tuyos. Puede tardar medio minuto.')
    return consigue({ busca: true }, 'Buscando tus tuits…', null, () => { lleva({ busca: false }); ponCabeza('No hemos podido leer tuits tuyos.') })
  }
  const leeTuit = enlace => {
    avisa('cargo', 'Leyendo el tuit. Tarda unos segundos.')
    return consigue({ enlace }, 'Leyendo tu tuit…', () => enfoca({ id: 'puesto', mira: true }), q => avisa('cargo', q.dice ?? FALLOS_CARGO[q.error] ?? NOLEE, true))
  }
  const otroCargo = () => consigue({ otro: true }, '', () => enfoca({ id: 'otro' }), () => ponCabeza('No se ha podido cambiar. Prueba otra vez.'))
  const situa = provincia => {
    avisa('sitio')
    return espera('PUT', { provincia }, (ok, q) => ok ? (lleva(q), enfoca({ id: 'puesto' })) : avisa('sitio', FALLOS[q.error] ?? NO, true))
  }
  const muestra = mapa => espera('PUT', { mapa }, (ok, q) => ok ? (lleva(q), ponDicho(null)) : ponDicho(NO))
  // Quien tiene la cuenta publica su DNIA y pega el enlace, como en xmas2026.tech
  const sella = enlace => {
    avisa('sello', 'Mirando el tuit.')
    return espera('PUT', { sella: enlace }, (ok, q) => {
      if (!ok) return avisa('sello', q.dice ?? FALLOS_SELLO[q.error] ?? NOLEE, true)
      entra({ ...actual.current, ...q }, true); ponDicho('DNIA sellado. Este navegador ya te reconoce.')
    })
  }
  // Si la arroba no es tuya, solo se olvida en este navegador
  const quita = () => {
    const ajeno = actual.current.ya
    return espera('DELETE', { sal: !!ajeno }, (ok, q) => ajeno ? sale(NOTAS.alta) : q.quitada ? sale('Ya no estás en la lista.') : ponDicho('No se ha podido quitar. Recarga la página y prueba otra vez.'))
  }
  const cierra = () => espera('DELETE', { sal: true }, ok => ok ? sale('Has cerrado la sesión. Para volver, escribe tu arroba y cuéntalo otra vez en X.') : ponDicho('No se ha podido cerrar la sesión. Prueba otra vez.'))
  // Abre X con el tuit escrito. El enlace es el de esa persona, así que debajo sale su DNIA sin adjuntar nada, y acaba en la marca de este navegador
  const cuenta = () => {
    const web = WEB + (r.ver ?? '') + (r.marca ?? ''), cc = mismaArroba(r.a, 'jgarcelan') ? '' : '\n\ncc @jgarcelan'
    const texto = r.k
      ? `Mi cargo en la República del Simcluster: ${r.k[0]}.\n\nVoy de número ${r.n} en la lista. Saca tu DNIA: ${web}`
      : `Ya tengo mi DNIA de la República del Simcluster y voy de número ${r.n} en la lista.\n\nSaca el tuyo: ${web}`
    const href = 'https://x.com/intent/post?' + new URLSearchParams({ text: texto + cc })
    window.open(href, '_blank', 'noopener'); ponDicho(<a href={href} target="_blank" rel="noopener">Si no se ha abierto X, pulsa aquí</a>); ponContado(true)
  }

  // ---------- Al abrir la página: primero, lo que recuerda el navegador; después, lo que dice el servidor
  useLayoutEffect(() => {
    const g = yo(); if (!g) return
    if (ajena && !mismaArroba(ajena.a, g.a)) ponConocida(true)
    else entra(g)
  }, [])
  useEffect(() => {
    let vale = true; const g = yo()
    // Quien se apuntó antes de que hubiera cookie manda su clave y la recibe ahora
    ;(g?.clave ? pide('PUT', { arroba: g.a }) : pide('GET')).then(([ok, q]) => {
      if (!vale) return
      const a = q.a ?? (ok && g?.clave ? g.a : null), deOtra = ajena && !mismaArroba(ajena.a, a ?? g?.a)
      if (q.error === 'fuera' || (ok && !a)) { // el servidor ya no te conoce
        if (!g) return
        if (deOtra) { yo(null); ponConocida(false) } else sale(q.error ? 'Ya no estás en la lista.' : 'Escribe otra vez tu arroba.')
        return
      }
      const ocupada = enMarcha.current || document.activeElement?.closest('form') || document.getElementById('arroba')?.value
      if (!ok || ocupada || yo()?.a !== g?.a) return
      const n = { ...g, ...q, a }
      if (deOtra) { yo(n); ponConocida(true) } else if (g) lleva(n); else entra(n)
    }).catch(() => {})
    return () => { vale = false }
  }, [])

  // La imagen que enseña X se pide ya, para que esté hecha cuando la necesite
  const ver = r?.ver; useEffect(() => { if (ver) new Image().src = ver.replace('?', '/dnia.png?') }, [ver])

  // Lo que se dibuja en el DNIA
  const d = useMemo(() => {
    const de = r ?? (borrador.arroba === undefined ? otra : null); if (!de) return borrador // si escribes, el DNIA de otra persona deja sitio al tuyo
    return { arroba: de.a, numero: de.n, fecha: +new Date(de.t ?? PRIMER_DIA), cargo: borrador.cargo ?? de.k?.[0], provincia: borrador.provincia ?? de.p, sellado: de.j, ver: de.ver }
  }, [r, otra, borrador])

  return {
    r, otra, conocida, d, golpe, foco, ocupado, avisos, cabeza, dicho, contado, abierto, buscando: !!borrador.cargo,
    escribe: ponBorrador, abre: que => { abre(que); enfoca({ id: que === 'cargo' ? 'tuit' : 'donde', baja: true }) },
    apunta, buscaMios, leeTuit, otroCargo, situa, muestra, sella, quita, cierra, cuenta,
  }
}
