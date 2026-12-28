// Lo que imprime el país: el nombramiento de cada persona y la foto del Gobierno. Todo en canvas, para poder llevárselo. Y dónde va cada silla del Congreso.
import { CARGOS, TODOS } from './datos.js'
import { C, TEXTO, TITULAR, bandera, cubre, prepara, roseta, sello, texto } from './dibujo.js'
import { grabado } from '../comun/grabado.js'

function renglones(x, t, w, s, p = 700, f = TEXTO) { x.font = `${p} ${s}px ${f}`; const r = ['']; for (const k of t.split(' ')) { const q = r.at(-1) ? `${r.at(-1)} ${k}` : k; if (x.measureText(q).width > w && r.at(-1)) r.push(k); else r[r.length - 1] = q } return r }
// Un titular en letra ancha, tan grande como quepa en w × h
// Reparte las palabras para que el último renglón no se quede con una sola
function parejos(x, t, w, s, p) { const n = renglones(x, t, w, s, p).length; while (w > 200 && renglones(x, t, w - 20, s, p).length === n) w -= 20; return renglones(x, t, w, s, p) }
function titular(x, t, w, h, s) { let l; do { s -= 2; l = renglones(x, t, w, s, 400, TITULAR) } while (s > 24 && (l.length * s * 1.06 > h || l.some(r => x.measureText(r).width > w))); return [l, s] }
const conBorde = (x, X, Y, w, h, c = '#fff', g = 2) => { bandera(x, X, Y, w, h); x.strokeStyle = c; x.lineWidth = g; x.strokeRect(X, Y, w, h) }

// El nombramiento. dice: por qué lo tiene. firme: sale de sus tuits o ya le han dado un ministerio, y va en verde; mientras es provisional, en papel blanco. retrato es su foto de X; sin ella sale la figura grabada.
export function nombramiento(cv, { a, titulo, dice, firme }, retrato) {
  const W = 1600, H = 900, F = 700, M = F + 64, ancho = W - M - 60, x = prepara(cv, W, H), [fondo, letra, suave] = firme ? [C.bosque, '#fff', '#cdeedb'] : ['#fff', C.tinta, '#3d6f58']
  x.fillStyle = fondo; x.fillRect(0, 0, W, H); x.save(); x.beginPath(); x.rect(F, 0, W - F, H); x.clip(); roseta(x, 1420, 700, 420, 29, .28, firme ? '#ffffff1f' : '#1a8f5a26', 1.5); roseta(x, 1420, 700, 230, 17, .3, firme ? '#ffffff1c' : '#cf222324', 1.5); x.restore()
  if (retrato) cubre(x, retrato, 0, 0, F, H); else x.drawImage(grabado(a, { w: F, h: H, tinta: firme ? C.menta : C.bosque, fondo: firme ? C.hondo : C.menta, claro: firme, paso: 8 }), 0, 0, F, H)
  conBorde(x, M, 62, 96, 64, firme ? '#fff' : C.tinta); texto(x, 'República del Simcluster', M + 120, 108, { s: 40, c: letra, max: ancho - 120 })
  texto(x, '@' + a, M - 2, 262, { f: TITULAR, p: 400, s: 66, c: suave, max: ancho })
  const [l, s] = titular(x, titulo, ancho, 372, 112); l.forEach((t, i) => texto(x, t, M - 4, 300 + s * .84 + i * s * 1.06, { f: TITULAR, p: 400, s, c: letra }))
  sello(x, W - 60 - 84, H - 60 - 84, 84, firme ? '#fff' : C.bosque, fondo); const t = dice.length > 30 ? 36 : 44, pie = parejos(x, dice, ancho - 210, t, 600); pie.forEach((r, i) => texto(x, r, M, H - 70 - (pie.length - 1 - i) * t * 1.2, { s: t, c: letra, max: ancho - 200 }))
}
// La foto del Gobierno, la de verdad o la tuya. gobierno: { cargo: [arroba, …] }. retratos: las fotos de X que han llegado, por arroba en minúsculas.
export function foto(cv, gobierno, titulo, retratos = {}) {
  const W = 1600, H = 1000, x = prepara(cv, W, H), caja = (c, X, Y, w, h, s) => {
    const g = gobierno[c], corta = Math.round(h - s * 2.75); x.fillStyle = g ? C.menta : '#ffffff1f'; x.fillRect(X, Y, w, h); const t = g ? C.tinta : '#fff'
    const suya = g && retratos[g[0].toLowerCase()]; if (suya) cubre(x, suya, X, Y, w, corta); else if (g) x.drawImage(grabado(g[0], { w, h: corta, fondo: C.menta, paso: s > 30 ? 4.8 : 3.6 }), X, Y, w, corta)
    texto(x, g ? '@' + g[0] : 'Vacante', X + s * .5, Y + corta + s * 1.3, { f: TITULAR, p: 400, s, c: t, max: w - s }); texto(x, CARGOS[c][0], X + s * .5, Y + corta + s * 2.15, { s: s * .72, p: 600, c: t, max: w - s, min: 9 })
  }
  x.fillStyle = C.bosque; x.fillRect(0, 0, W, H); conBorde(x, 48, 40, 135, 90, '#fff', 3); texto(x, titulo, 214, 112, { f: TITULAR, p: 400, s: 78, c: '#fff', max: 1338 })
  caja('pre', 48, 170, 470, 782, 50); TODOS.slice(1).forEach((c, i) => caja(c, 534 + i % 4 * 257, 170 + Math.floor(i / 4) * 395, 247, 387, 26))
}

// El hemiciclo: dónde va cada asiento, en una caja de radio 1 con el centro abajo. Se llena desde las primeras filas del centro.
// No hay tope: crece con cada persona y siempre queda uno libre para la siguiente. Con menos de 60 sillas no parecería un hemiciclo.
export const aforo = n => Math.max(60, n + 1)
const hechos = new Map()
export function asientos(n) {
  if (hechos.has(n)) return hechos.get(n)
  const f = Math.max(4, Math.round(.52 * Math.sqrt(n)) + 1), radios = Array.from({ length: f }, (_, i) => .38 + .62 * i / (f - 1)), S = radios.reduce((a, b) => a + b, 0), cuantos = radios.map(r => Math.floor(n * r / S)); let faltan = n - cuantos.reduce((a, b) => a + b, 0); for (let i = f - 1; faltan > 0; i = (i - 1 + f) % f, faltan--) cuantos[i]++
  const l = radios.flatMap((r, i) => Array.from({ length: cuantos[i] }, (_, j) => { const a = j / (cuantos[i] - 1); return { x: -Math.cos(a * Math.PI) * r, y: -Math.sin(a * Math.PI) * r, orden: r * 1.1 + Math.abs(a - .5) } })).sort((a, b) => a.orden - b.orden)
  const r = { l, radio: Math.min(.62 / (f - 1), ...radios.map((q, i) => Math.PI * q / (cuantos[i] - 1))) * .43 }; hechos.set(n, r); return r
}
