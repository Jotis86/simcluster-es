// La bandera, el escudo y el DNIA, en un canvas. También coloca los rótulos del mapa.
import { PROVINCIAS } from './datos.js'
import { GEO } from '../comun/geo.js'
import { grabado, semilla } from '../comun/grabado.js'

export const C = { tinta: '#17141f', gris: '#6b6577', papel: '#ffffff', rojo: '#cf2232', hoja: '#1a8f5a', bosque: '#0b5a3c', hondo: '#062b1e', menta: '#e3f3ea', amarillo: '#ffc62e', boli: '#1b3f8f' }
// El mapa oficial: cinco verdes repartidos para que no se toquen dos provincias iguales (GEO[id].c)
export const TIERRA = ['#bfe6cd', '#a3d9b8', '#d5f0de', '#8ccba6', '#e6f7ec']
export const MONO = '"Chivo Mono", ui-monospace, monospace', FIRMA = '"Nothing You Could Do", cursive'
export const TITULAR = '"Special Gothic Expanded One", "Arial Black", sans-serif', TEXTO = '"Special Gothic", "Helvetica Neue", sans-serif'
export const fuentes = () => Promise.all([`40px ${TITULAR}`, `700 30px ${TEXTO}`, `600 30px ${TEXTO}`, `400 30px ${TEXTO}`, `500 30px ${MONO}`, `40px ${FIRMA}`].map(f => document.fonts.load(f, 'aÑ<@')))

// Escudo en una caja de 200 × 200: dos llaves por columnas de Hércules, corona de racks y el clúster dentro. Es el mismo de bandera.svg.
const ESCUDO = {
  llaves: 'M50 40C32 40 40 64 40 80C40 93 34 99 22 101C34 103 40 109 40 122C40 138 32 162 50 162M150 40C168 40 160 64 160 80C160 93 166 99 178 101C166 103 160 109 160 122C160 138 168 162 150 162',
  campo: 'M66 58H134V108C134 136 116 152 100 160C84 152 66 136 66 108Z',
  corona: 'M68 50V32H79V40H91V26H109V40H121V32H132V50Z',
  enlaces: 'M100 106L100 76M100 106L79 88M100 106L121 88M100 106L84 126M100 106L117 124M79 88L100 76L121 88M84 126L100 143L117 124',
  nodos: [[100, 106, 9], [100, 76, 5.5], [79, 88, 5.5], [121, 88, 5.5], [84, 126, 5.5], [117, 124, 5.5], [100, 143, 4.5]],
}
export function escudo(x, lado, cx, cy, tinta, fondo) {
  x.save(); x.translate(cx - lado / 2, cy - lado / 2); x.scale(lado / 200, lado / 200)
  x.strokeStyle = x.fillStyle = tinta; x.lineJoin = x.lineCap = 'round'
  x.lineWidth = 9; x.stroke(new Path2D(ESCUDO.llaves)); x.fill(new Path2D(ESCUDO.corona)); x.fill(new Path2D(ESCUDO.campo))
  x.strokeStyle = x.fillStyle = fondo; x.lineWidth = 3; x.stroke(new Path2D(ESCUDO.enlaces))
  for (const [a, b, r] of ESCUDO.nodos) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill() }
  x.restore()
}
// La bandera es un diff: una línea que se quita y una que se añade.
export function bandera(x, X, Y, w, h) {
  x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip()
  x.fillStyle = C.rojo; x.fillRect(X, Y, w, h / 2); x.fillStyle = C.hoja; x.fillRect(X, Y + h / 2, w, h / 2)
  x.fillStyle = '#fff'; const g = h * .07, l = h * .2, cx = X + h * .27
  x.fillRect(cx - l / 2, Y + h * .25 - g / 2, l, g); x.fillRect(cx - l / 2, Y + h * .75 - g / 2, l, g); x.fillRect(cx - g / 2, Y + h * .75 - l / 2, g, l)
  escudo(x, h * .78, X + w * .6, Y + h / 2, '#fff', C.tinta); x.restore()
}

export function texto(x, t, X, Y, { f = TEXTO, p = 700, s = 30, c = C.tinta, max, a = 'left', min = 12 } = {}) {
  x.textAlign = a; x.textBaseline = 'alphabetic'; x.fillStyle = c
  do x.font = `${p} ${s}px ${f}`; while (max && x.measureText(t).width > max && --s > min)
  if (max && x.measureText(t).width > max) { while (t.length > 1 && x.measureText(t + '…').width > max) t = t.slice(0, -1); t += '…' }
  x.fillText(t, X, Y); return s
}
export function roseta(x, cx, cy, R, k, d, color, ancho = 1) {
  x.strokeStyle = color; x.lineWidth = ancho; x.beginPath()
  for (let i = 0; i <= 2400; i++) { const t = i / 2400 * Math.PI * 2 * 7, r = R * (.72 + d * Math.cos(k * t / 7)); x[i ? 'lineTo' : 'moveTo'](cx + r * Math.cos(t), cy + r * Math.sin(t)) }
  x.stroke()
}
export const prepara = (cv, w, h) => { if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h } const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); return x }

// Los colores del país para un cartel, según la arroba: [fondo, letra, tinta del grabado, si la tinta es clara]
const TONOS = [[C.bosque, '#fff', C.menta, true], [C.rojo, '#fff', '#fff', true], [C.tinta, '#fff', '#fff', true], ['#fff', C.tinta, C.bosque, false]]
export const tono = a => TONOS[semilla(a.toLowerCase()) % TONOS.length]
// La foto de X cubre la caja entera y se recorta lo que sobra. foco: qué altura se conserva, de 0 a 1.
export function cubre(x, f, X, Y, w, h, foco = .4) { const e = Math.max(w / f.width, h / f.height), sw = w / e, sh = h / e; x.imageSmoothingQuality = 'high'; x.drawImage(f, (f.width - sw) / 2, (f.height - sh) * foco, sw, sh, X, Y, w, h) }
// La cara de alguien: su foto de X. Sin ella, la inicial sobre uno de los verdes del mapa en las listas y un busto grabado en el Gobierno.
const retratos = new Map()
const TALLA = { 1: [429, 510], 2: [645, 930], 3: [600, 600] } // 1: los ministerios. 2: la Presidencia, que es más alta. 3: la carta del juego.
export function retrato(a, grande, foto) {
  const id = a.toLowerCase(), k = `${id} ${grande || 0}${foto ? ' x' : ''}`; if (retratos.has(k)) return retratos.get(k)
  let cv = document.createElement('canvas'); const [w, h] = TALLA[grande] ?? [144, 144]
  if (foto) { cv.width = w; cv.height = h; cubre(cv.getContext('2d'), foto, 0, 0, w, h) }
  else if (grande) cv = grabado(id, { w: Math.round(w / 1.5), h: Math.round(h / 1.5), fondo: C.menta, paso: grande === 1 ? 4 : 5 })
  else { cv.width = cv.height = 96; const x = cv.getContext('2d'); x.fillStyle = TIERRA[semilla(id) % 4]; x.fillRect(0, 0, 96, 96); texto(x, (id.replace(/^demo_/, '').match(/[a-z0-9]/)?.[0] ?? '@').toUpperCase(), 48, 68, { f: TITULAR, p: 400, s: 54, c: C.bosque, a: 'center' }) }
  retratos.set(k, foto ? cv.toDataURL('image/jpeg', .9) : cv.toDataURL()); return retratos.get(k)
}

// El sello de la República a una tinta: el escudo entre laureles, una estrella por provincia y el lema
export function sello(x, cx, cy, R, tinta, fondo) {
  x.save(); x.translate(cx, cy); x.scale(R / 200, R / 200); x.strokeStyle = x.fillStyle = tinta
  const aro = (r, g) => { x.lineWidth = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke() }
  if (fondo) { x.fillStyle = fondo; x.beginPath(); x.arc(0, 0, 197, 0, 7); x.fill(); x.fillStyle = tinta } aro(196, 7); aro(184, 2); aro(143, 2)
  x.font = `400 24px ${TITULAR}`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'
  const arco = (t, r, aire, abajo) => { const m = [...t].map(c => x.measureText(c).width + aire), total = m.reduce((a, b) => a + b, 0); let q = -total / 2; [...t].forEach((c, i) => { const a = (q + m[i] / 2) / r; q += m[i]; x.save(); x.rotate(abajo ? -a : a); x.fillText(c, 0, abajo ? r : -r); x.restore() }) }
  arco('REPÚBLICA DEL SIMCLUSTER', 155, 1.5); arco('PLUS ULTRATHINK', 172, 3, true)
  for (let i = 0; i < 52; i++) { x.save(); x.rotate(i / 52 * Math.PI * 2); x.translate(0, -130); x.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 2.2 : 5.4, a = -Math.PI / 2 + j * Math.PI / 5; x[j ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)) } x.fill(); x.restore() }
  for (const s of [1, -1]) for (let j = 0; j < 10; j++) { const a = (97 + j * 12) * Math.PI / 180; for (const k of [-1, 1]) { x.save(); x.scale(s, 1); x.rotate(a - Math.PI / 2); x.translate(0, 100); x.rotate(k * .5); x.beginPath(); x.ellipse(-10, 0, 11, 4, 0, 0, 7); x.fill(); x.restore() } }
  escudo(x, 148, 0, 2, tinta, fondo ?? '#fff'); x.restore()
}

// provincias: con los nombres que haya votado la gente, que salen de vista.js
export function dnia(cv, d, provincias = PROVINCIAS) {
  const x = prepara(cv, 1600, 1000), W = 1600, H = 1000, arroba = d.arroba || 'tu_arroba', foto = d.foto ?? grabado(arroba, { w: 348, h: 451, fondo: '#fff', paso: 7.5 })
  x.save(); x.beginPath(); x.roundRect(0, 0, W, H, 56); x.clip(); x.fillStyle = '#f4fbf6'; x.fillRect(0, 0, W, H)
  roseta(x, 1130, 560, 430, 29, .28, '#1a8f5a40', 1.2); roseta(x, 1130, 560, 250, 17, .3, '#cf223238', 1.2); roseta(x, 250, 520, 380, 37, .2, '#1a8f5a33', 1.2)
  // Cabecera: la línea roja del diff
  x.fillStyle = C.rojo; x.fillRect(0, 0, W, 188); bandera(x, 64, 36, 174, 116); x.strokeStyle = '#ffffff'; x.lineWidth = 4; x.strokeRect(64, 36, 174, 116)
  texto(x, 'República del Simcluster', 272, 92, { f: TITULAR, p: 400, s: 50, c: '#fff' }); texto(x, 'Documento Nacional de Identidad Artificial', 274, 138, { p: 400, s: 32, c: '#fff' }); texto(x, 'DNIA', W - 60, 136, { f: TITULAR, p: 400, s: 112, c: '#fff', a: 'right' })
  x.font = `500 9.2px ${MONO}`; x.fillStyle = C.rojo; x.textAlign = 'left'; x.save(); x.beginPath(); x.rect(64, 200, W - 128, 14); x.clip(); x.fillText('PLUSULTRATHINK'.repeat(24), 64, 211); x.restore()

  const fx = 64, fy = 238, fw = 348, fh = 451
  cubre(x, foto, fx, fy, fw, fh)
  const campo = (t, v, X, Y, max) => { texto(x, t, X, Y, { p: 400, s: 30, c: '#3d6f58' }); texto(x, v, X, Y + 50, { p: 600, s: 48, max }) }
  texto(x, '@' + arroba, 456, 322, { f: TITULAR, p: 400, s: 88, max: 1070, min: 30 })
  const a = 460, b = 1020, m = 520, mb = 516
  campo('Nombre', d.nombre || 'Sin declarar', a, 408, m); campo('Válido hasta', 'Que se caiga producción', b, 408, mb)
  campo('Cargo', d.cargo || 'Sin destino', a, 524, 1070)
  campo(...(d.numero ? ['Escaño', `n.º ${d.numero}${d.sinSitio ? '' : `, por ${provincias[d.provincia][0]}`}`] : ['Vive en', d.sinSitio ? 'Sin declarar' : provincias[d.provincia][0]]), a, 640, m); if (!d.jura) campo('Expedido en', 'Localhost', b, 640, mb)
  texto(x, d.firma || 'LGTM', fx + fw / 2, 764, { f: FIRMA, p: 400, s: 56, max: fw, a: 'center', c: C.boli })

  if (d.jura) { // el tampón, cuando se sabe que la cuenta es suya
    x.save(); x.translate(1266, 712); x.rotate(-.12); x.globalAlpha = .88; x.strokeStyle = C.hoja; x.lineWidth = 8; x.strokeRect(-190, -64, 380, 124); x.lineWidth = 2.5; x.strokeRect(-178, -52, 356, 100)
    texto(x, 'EN REGLA', 0, 6, { f: TITULAR, p: 400, s: 46, c: C.hoja, a: 'center' }); texto(x, new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric' }).format(d.jura).toUpperCase(), 0, 38, { s: 25, c: C.hoja, a: 'center' }); x.restore()
  }
  // Pie: la línea verde, con la zona de lectura mecánica en dos líneas de 40 caracteres a paso fijo
  const mrz = s => s.normalize('NFD').replace(/[^\w ]/g, '').toUpperCase().replace(/[ _]/g, '<').padEnd(40, '<').slice(0, 40)
  x.fillStyle = C.hoja; x.fillRect(0, 822, W, 178); x.font = `500 38px ${MONO}`; x.fillStyle = '#fff'; x.textAlign = 'center'
  for (const [i, s] of [mrz(`IDSCES${String(d.numero ?? 0).padStart(6, '0')} ${arroba}`), mrz(`${d.sinSitio ? '' : provincias[d.provincia][0] + ' '}SIMCLUSTER ES PLUS ULTRATHINK`)].entries())
    [...s].forEach((c, j) => x.fillText(c, 84 + j * (W - 168) / 39, 896 + i * 56))
  x.restore()
}

// Rótulos que no caben en su provincia: van en el mar, en blanco. Con true, unidos por una línea.
const MAR = { '48': [604, 80, true], '20': [672, 100, true], '01': [724, 128, true], '51': [520, 690, true], '52': [664, 728, true], '38': [150, 640], '35': [238, 624], '07': [905, 440], '36': [258, 262], '12': [812, 352], '43': [836, 322], '03': [778, 494] }
const AJUSTE = { '26': [0, 2], '39': [-2, -4], '11': [-5, -6], '08': [2, 0], '28': [0, 6], '33': [0, 2], '14': [0, -4], '29': [6, 0], '40': [-2, 5], '34': [-1, -8], '46': [-5, 0], '25': [-3, 0], '17': [-2, 0] }
export function rotulos(provincias = PROVINCIAS) {
  return Object.entries(GEO).map(([id, { x, y }]) => {
    const [mx, my, linea] = MAR[id] ?? [], [dx, dy] = AJUSTE[id] ?? [0, 0]
    return { id, lineas: (provincias[id][2] ?? provincias[id][0]).split('|'), x: mx ?? x + dx, y: my ?? y + dy, mar: !!mx, ancla: linea ? [x, y] : null }
  })
}
// Un dibujo por cargo, en una caja de 48 × 48. El segundo trazo se recorta sobre el primero.
export const PICTOS = {
  pre: ['M5 34V12H13V19H19V8H29V19H35V12H43V34ZM5 37H43V42H5Z', ''],
  keb: ['M22.5 2H25.5V46H22.5ZM16 7H32L37 15H11ZM10 17H38L36 24H12ZM13 26H35L32 33H16ZM17 35H31L28 40H20Z', ''],
  lin: ['M24 3L42 9V23C42 34 34 41 24 45C14 41 6 34 6 23V9Z', 'M16 16L32 32M32 16L16 32'],
  hac: ['M24 4A20 20 0 1 0 24 44A20 20 0 1 0 24 4Z', 'M14 17H34M24 17V35'],
  mem: ['M24 4A20 20 0 1 0 24 44A20 20 0 1 0 24 4Z', 'M8 19H40M13 21V24H20V21M28 21V24H35V21M15 32Q24 39 33 32'],
  rev: ['M22 5H26V38H35V43H13V38H22ZM7 11H41V15H7ZM3 29L11 14L19 29A8 6 0 0 1 3 29ZM29 29L37 14L45 29A8 6 0 0 1 29 29Z', ''],
  des: ['M24 2C32 9 34 17 34 28H14C14 17 16 9 24 2ZM12 23L5 35H12ZM36 23L43 35H36ZM18 31H30L24 46Z', 'M24 15V20'],
  obr: ['M17 4H31V8H28V18L42 40Q43 44 39 44H9Q5 44 6 40L20 18V8H17Z', 'M15 33H33'],
  rep: ['M4 24L24 6L44 24V43H29V31H19V43H4Z', 'M24 14V22M20 18H28'],
}
