// Cargos para mucha gente de una vez, con el mismo sistema que la página: busca sus tuits públicos y saca tres propuestas. No se publica.
//   npm run pasada -- --gasta 1.5 arroba arroba…
//   npm run pasada -- --gasta 9 .data/2-cargos.txt      toda la gente de ese fichero
// Lo deja en .data/3-pasada.json. Si se corta, se repite la orden: a quien ya esté no se le vuelve a buscar. --gasta es lo máximo, en dólares.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { cargosDe } from '../lib/espera/cargo.js'
import { arroba } from '../lib/espera/lista.js'
import { tuitsDe } from '../lib/espera/tuits.js'

const F = new URL('../.data/3-pasada.json', import.meta.url), hechas = existsSync(F) ? JSON.parse(readFileSync(F, 'utf8')) : {}
const args = process.argv.slice(2), g = args.indexOf('--gasta'), tope = Number(args[g + 1]); if (g < 0 || !(tope > 0)) throw new Error('Pon cuánto como mucho, en dólares: --gasta 1.5')
const quien = args.filter((_, i) => i !== g && i !== g + 1).flatMap(v => existsSync(v) ? readFileSync(v, 'utf8').split('\n').filter(l => l.startsWith('@')).map(l => l.split('|')[0]) : [v]).map(arroba).filter(Boolean)
const cola = [...new Map(quien.map(a => [a.toLowerCase(), a])).values()].filter(a => !hechas[a.toLowerCase()]), PERSONA = .09 // lo que se aparta por persona antes de empezar

// Lo gastado de verdad: 1 $ por millón de tokens de entrada, 5 $ de salida y 0,01 $ por paso de búsqueda
let gastado = 0, apartado = 0; const red = globalThis.fetch, di = console.log; console.log = () => {}
globalThis.fetch = async (u, o) => { const r = await red(u, o); if (String(u).startsWith('https://api.openai.com/') && r.ok) { const j = await r.clone().json(); gastado += (j.usage?.input_tokens ?? 0) / 1e6 + (j.usage?.output_tokens ?? 0) * 5 / 1e6 + .01 * j.output.filter(x => x.type === 'web_search_call').length } return r }

await Promise.all(Array.from({ length: 8 }, async () => {
  while (cola.length && gastado + apartado + PERSONA <= tope) {
    const a = cola.shift(); apartado += PERSONA
    try { const l = await tuitsDe(a), cargos = l ? await cargosDe(l) : []; hechas[a.toLowerCase()] = { a, tuits: l?.tuits.length ?? 0, cargos }; writeFileSync(F, JSON.stringify(hechas, null, 1)); di(`@${a}: ${l?.tuits.length ?? 0} tuits${cargos.length ? `, ${cargos[0][0]}` : ''}`) } finally { apartado -= PERSONA }
  }
}))
di(`\nGastado: ${gastado.toFixed(2)} $. Quedan ${cola.length} por hacer.`)
