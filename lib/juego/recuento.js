// Las cuentas. Las usan el servidor, para levantar acta, y la web, para enseñar cómo va.
import { TODOS } from './datos.js'

export const suma = v => Object.values(v ?? {}).reduce((a, b) => a + b, 0)
// El ministerio que más le dan a una persona, o nada si aún no le han dado ninguno. v: { cargo: votos }
export const favorito = v => TODOS.reduce((g, c) => (v?.[c] ?? 0) > (v?.[g] ?? 0) ? c : g, undefined)
// La clasificación de cada cargo: { cargo: [[arroba, votos]…] }. A igualdad, primero quien lleva más tiempo.
// gente: [{ n, a }…]; votos: { arroba en minúsculas: { cargo: votos } }
export const clasifica = (gente, votos) => Object.fromEntries(TODOS.map(c => [c, gente.map(({ n, a }) => [a, votos[a.toLowerCase()]?.[c] ?? 0, n]).filter(x => x[1] > 0).sort((x, y) => y[1] - x[1] || x[2] - y[2]).map(([a, v]) => [a, v])]))
// Quién se queda cada cargo: primero la Presidencia y después, de más a menos votos. Nadie se lleva dos.
export function reparte(cargos) {
  const g = {}, con = new Set(), pon = (c, l) => { g[c] = l; con.add(l[0].toLowerCase()) }
  if (cargos.pre?.[0]) pon('pre', cargos.pre[0])
  const resto = Object.entries(cargos).filter(([c]) => c !== 'pre').flatMap(([c, l]) => l.map((x, i) => [c, x, i])).sort((a, b) => b[1][1] - a[1][1] || a[2] - b[2])
  for (const [c, x] of resto) if (!g[c] && !con.has(x[0].toLowerCase())) pon(c, x)
  return g
}
// La noche del 31 los cargos salen de uno en uno y la Presidencia, la última. k: qué parte del escrutinio ha pasado, de 0 a 1.
export const ORDEN = [...TODOS.slice(1).reverse(), 'pre']
export const corte = (gobierno, k) => Object.fromEntries(ORDEN.slice(0, k >= 1 ? 9 : Math.floor(Math.max(0, k) * ORDEN.length)).filter(c => gobierno[c]).map(c => [c, gobierno[c]]))
