// El país inventado del juego en local: quién vive en él, a quién le han dado qué y lo que tuitean. Sale siempre igual, porque el azar parte de la misma semilla
import { PROVINCIAS, TODOS } from '../lib/juego/datos.js'

let s = 20261222
export const azar = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
export const uno = l => l[Math.floor(azar() * l.length)]

const H = 36e5
export const NOMBRES = 'lola pepe marta iker nuria pablo aitana hugo carla dani sofia alex vera marc elsa bruno irene jon paula leo clara unai rocio adri noa saul ines raul emma biel alba oscar lucia nil gala toni julia eric mar xabi'.split(' ')
const DONDE = Object.keys(PROVINCIAS).flatMap(p => Array(({ 44: 12, 28: 26, '08': 20, 46: 11, 41: 10, 50: 10, 48: 9, 29: 8, 15: 6, 33: 4, 18: 5, '03': 5 })[p] ?? 1).fill(p))
const PROMESAS = [
  'Salsa mixta gratis a partir de las tres de la mañana.',
  'Quien escriba «estoy encantado de anunciar» paga una ronda.',
  'La factura de la API, en castellano y con dibujos.',
  'Un museo del meme en 404 Teruel.',
  'Los viernes se despliega, pero de cañas.',
  'Ninguna reunión que pudiera ser un mensaje.',
  'Mapa oficial de kebabs con enchufe.',
  'Una silla buena por cada ronda levantada.',
]
const HECHOS = [
  ['Director/a General de Despliegues en Viernes', 'Por romper producción a las 18:55 y contarlo a las 18:56'],
  ['Embajador/a ante el Kebab de Guardia', 'Por defender la salsa mixta en tres hilos distintos'],
  ['Registrador/a de Side Projects sin Lanzar', 'Por anunciar el mismo lanzamiento cuatro lunes seguidos'],
  ['Secretario/a de Estado de Siestas con Agentes Trabajando', 'Por dejar tres agentes en marcha e irse a la siesta'],
  ['Cronista Oficial de Dominios sin Renovar', 'Por comprar otro dominio y pedir que nadie pregunte'],
  ['Comisario/a de Tokens Perdidos', 'Por quedarse sin tokens a mitad de una idea buenísima'],
  ['Inspector/a General de Reuniones Evitables', 'Por convocar una reunión para decidir cuándo es la reunión'],
  ['Defensor/a del Botón Cuatro Píxeles a la Izquierda', 'Por mover un botón y proclamar que ahora se vende solo'],
  ['Cónsul de Cañas ante los Meetups', 'Por no recordar ninguna charla del evento de anoche'],
]
export const TUITS = [
  'Otro viernes, otro deploy a las 18:55. ¿Qué puede salir mal?',
  'Actualización: ha salido mal.',
  'He roto producción pero el commit era precioso.',
  'No es que despliegue los viernes, es que los viernes me despliegan a mí.',
  'Kebab de las tres de la mañana, el único benchmark que respeto.',
  'Con salsa mixta. Siempre. No voy a discutir esto en internet.',
  'He comprado otro dominio. No preguntéis.',
  'Tengo 31 dominios y cero proyectos en producción. Eso también es un portfolio.',
  'Mi agente lleva cuarenta minutos arreglando un punto y coma. Le estoy cogiendo cariño.',
  'He dejado tres agentes trabajando y me he ido a la siesta. El futuro era esto.',
  'Claude me ha pedido perdón nueve veces en la misma sesión. Yo a él, diez.',
  'Me he quedado sin tokens a mitad de una idea buenísima. Ya no me acuerdo de la idea.',
  'La factura de la API ya tiene su propia línea en el presupuesto de casa.',
  'Esta reunión podría haber sido un mensaje. Y el mensaje, un silencio.',
  'Tercera reunión para decidir cuándo es la reunión.',
  'He cambiado el botón cuatro píxeles a la izquierda. Ahora sí se vende solo.',
  'Si tu web no tiene modo oscuro no me quieres.',
  'En mi máquina funciona. Os mando mi máquina.',
  'El bug no estaba en el código, estaba en mí.',
  'Mañana lanzo el side project. Esta vez de verdad.',
  'Mañana ya si eso.',
  '¿Quién se viene a unas cañas después del meetup? El meetup es opcional.',
  'Gran evento anoche. No recuerdo ninguna charla.',
  'He pasado los evals. No sé cuáles, pero los he pasado.',
  'Café número cinco. El código ya compila por miedo.',
  'Las mejores ideas llegan a las tres de la mañana y se van a las nueve.',
  'Encantado de anunciar que no tengo nada que anunciar. Esto en LinkedIn funcionaría.',
  'Abro LinkedIn, leo una lección de liderazgo sobre un aeropuerto, cierro LinkedIn.',
  'Review de 2.000 líneas aprobada en cuatro segundos. Confianza se llama.',
  'Se me ha llenado el disco de node_modules y de recuerdos.',
]

// Los datos como los guarda lib/juego/urna.js, la gente que hay y qué cargo le daría alguien a cada cual. hash: el de urna.js
export function pais(hash) {
  const ahora = Date.now(), t = { num: {}, padron: {}, votos: {}, votantes: {}, cuentas: {}, ultimos: {}, nombres: {}, 'votos-nombres': {} }
  // A unas personas las han nominado y otras han sellado su DNIA
  const gente = Array.from({ length: 96 }, (_, i) => {
    const a = `demo_${NOMBRES[i % 40]}${i < 40 ? '' : Math.floor(i / 40) + 1}`, propia = azar() < .5, alta = ahora - (96 - i) / 96 * 60 * H - azar() * H
    const v = { n: i + 1, a, t: alta, ...(propia && { k: hash(`demo${i}`.padEnd(32, '0')), p: uno(DONDE) }) }
    if (propia) {
      v.j = Math.min(ahora - 6e4, alta + azar() * 3 * H); if (azar() < .4) v.f = uno(PROMESAS)
      if (azar() < .85) { v.cargos = [uno(HECHOS)]; v.cual = 0; v.ct = v.j + 9e3; v.g = uno(['a', 'o', '']) }
    }
    return t.padron[a] = v
  })
  t.num.padron = gente.length

  // Cada persona tiene un par de cargos que le pegan, y unas son más conocidas que otras
  const pegan = new Map(gente.map(v => [v.a, [uno(TODOS), uno(TODOS)]])), fama = new Map(gente.map(v => [v, .12 + azar() ** 2 * .8]))
  const cargoPara = a => { if (!pegan.has(a)) pegan.set(a, [uno(TODOS), uno(TODOS)]); return azar() < .62 ? pegan.get(a)[azar() < .7 ? 0 : 1] : uno(TODOS) }
  const mete = (k, v, c, cuando) => {
    t.votos[`${k}:${v.a}`] = { k, id: v.a, c, t: cuando }; t.cuentas[`${v.a}:${c}`] = (t.cuentas[`${v.a}:${c}`] ?? 0) + 1
    if (!t.votantes[k]) { t.votantes[k] = 1; t.cuentas['*'] = (t.cuentas['*'] ?? 0) + 1 }
  }
  const votantes = [...gente.filter(v => v.k).map(v => v.k), ...Array.from({ length: 90 }, (_, i) => hash(`visita${i}`.padEnd(32, '0')))]
  for (const k of votantes) { const ganas = .15 + azar() * .6; for (const v of gente) if (v.k !== k && azar() < fama.get(v) * ganas) mete(k, v, cargoPara(v.a), ahora - azar() ** 2 * 50 * H - 6e4) }
  Object.values(t.votos).sort((a, b) => b.t - a.t).slice(0, 8).forEach((v, i) => { t.ultimos[i + 1] = { t: v.t, a: v.id, c: v.c } }); t.num.ultimos = 8

  // Nombres de provincias propuestos, con unos cuantos votos cada uno
  const J = gente.filter(v => v.j), propuestos = [['44', 'Teruel.exe', 9], ['44', 'Teruel 200 OK', 6], ['50', 'Zaragoza.zip', 5], ['41', 'Sevilla++', 2]]
  for (const [i, [p, x, votos]] of propuestos.entries()) {
    const id = i + 1; t.nombres[id] = { id, p, x, n: J[i].n, t: ahora - (30 - i * 6) * H }
    for (const v of J.filter(v => !t['votos-nombres'][`${p}:${v.n}`]).slice(0, votos)) t['votos-nombres'][`${p}:${v.n}`] = { p, id, n: v.n, t: ahora }
  }
  t.num.nombres = propuestos.length

  // El buzón de ideas. Para verlo, escribe una arroba de CONFIG.moderacion y sella el DNIA
  const ideas = [
    ['+', 'Poder ver el Gobierno que ha hecho cada persona, para picarnos.', J[6]],
    ['-', 'En el móvil cuesta acertar con Ceuta y Melilla en el mapa.', J[11]],
    ['+', 'Que el DNIA se pueda llevar en el Wallet.\n\nYa sé que no sirve para nada. Por eso.', null],
  ]
  t.ideas = Object.fromEntries(ideas.map(([s, x, v], i) => [i + 1, { id: i + 1, s, x, t: ahora - (30 - i * 7) * H, ...(v && { a: v.a, n: v.n }) }])); t.num.ideas = ideas.length
  return { datos: t, gente: gente.map(v => v.a), cargoPara }
}
