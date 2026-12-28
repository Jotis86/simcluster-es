// Todo lo que la web necesita para pintarse, de una vez.
import { forma } from '../../../../../lib/juego/datos.js'
import { juego, nombres, publico, siembra, suCargo, vale } from '../../../../../lib/juego/pais.js'
import { hayX } from '../../../../../lib/juego/x.js'
import { atiende, cache, no, si, urna } from '../../../../../lib/juego/urna.js'

// Lo último que ha pasado: [qué, cuándo, a quién, ministerio o cargo]
function novedades(padron, ultimos) {
  const estan = new Set(padron.filter(vale).map(v => v.a))
  const votos = ultimos.filter(u => estan.has(u.a)).map(u => [u.nueva ? 'nomina' : 'voto', u.t, u.a, u.c])
  const altas = padron.filter(v => vale(v) && v.j).map(v => v.cargos ? ['estrena', Math.max(v.j, v.ct), v.a, forma(suCargo(v)[0], v.g)] : ['acepta', v.j, v.a])
  return [...votos, ...altas].sort((a, b) => b[1] - a[1]).slice(0, 12)
}

export const GET = atiende(async () => {
  if (!urna) return no(503, 'El país todavía no está abierto.')
  const [padron, propuestas, votos, ultimos] = await Promise.all(['padron', 'nombres', 'votos-nombres', 'ultimos'].map(t => urna.todas(t))); await siembra(padron)
  const j = await juego(padron), nuevos = Object.entries(nombres(propuestas, votos)).filter(([, q]) => q.gana).map(([p, q]) => [p, { x: q.lista[0].x, n: q.lista[0].n }])
  return si({
    gente: publico(padron),
    nombres: Object.fromEntries(nuevos),
    novedades: j.k === undefined ? novedades(padron, ultimos) : [],
    lee: hayX(),
    ...j,
    ...(process.env.JURA_DE_PEGA && { demo: true }),
  }, cache(j.k < 1 ? 3 : 10))
})
