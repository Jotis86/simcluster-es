// Vive un rato en el país: un Redis por HTTP simulado que habla como Upstash (POST ["ORDEN", ...] → { result }) y un X simulado.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'

const h = {}, n = {}, ORDEN = {
  HGET: (k, c) => h[k]?.[c] ?? null, HSET: (k, c, v) => { (h[k] ??= {})[c] = v; return 1 }, HVALS: k => Object.values(h[k] ?? {}),
  HSETNX: (k, c, v) => { const t = h[k] ??= {}; if (c in t) return 0; t[c] = v; return 1 }, HDEL: (k, ...c) => { c.forEach(c => delete h[k]?.[c]); return c.length },
  HINCRBY: (k, c, v) => { const t = h[k] ??= {}; t[c] = String(Number(t[c] ?? 0) + Number(v)); return Number(t[c]) }, HGETALL: k => Object.entries(h[k] ?? {}).flat(), HMGET: (k, ...c) => c.map(c => h[k]?.[c] ?? null),
  HSCAN: (k, c, _, m) => { const l = Object.entries(h[k] ?? {}), i = Number(c), pag = l.slice(i, i + Math.min(m, 5)); return [String(i + 5 < l.length ? i + 5 : 0), pag.flat()] }, // páginas de cinco, para que haya varias
  INCR: k => n[k] = (n[k] ?? 0) + 1, EXPIRE: () => 1,
  SET: (k, v, nx, ex, s) => { assert.deepEqual([nx, ex], ['NX', 'EX']); assert.ok(Number.isInteger(s)); if (k in n) return null; n[k] = v; return 'OK' },
}
const srv = createServer(async (q, r) => { let b = ''; for await (const t of q) b += t; const [o, ...a] = JSON.parse(b); r.end(JSON.stringify(q.headers.authorization === 'Bearer t' ? ORDEN[o] ? { result: ORDEN[o](...a) } : { error: `no existe ${o}` } : { error: 'no' })) })
await new Promise(ok => srv.listen(0, ok))
process.env.KV_REST_API_URL = `http://127.0.0.1:${srv.address().port}`; process.env.KV_REST_API_TOKEN = 't'
const fuera = {} // servicios de fuera que pone cada prueba: principio de la dirección → qué contesta
const X = {}, red = globalThis.fetch, caras = {}, pedidas = [] // X: tuit → [autor, texto]. caras: arroba → código que da unavatar.io, o 200 con una imagen
globalThis.fetch = (u, o) => {
  if (String(u).startsWith('https://unavatar.io/')) { const a = new URL(u).pathname.split('/').pop(), c = caras[a] ?? 200; pedidas.push([a, o.headers['x-api-key']]); return Promise.resolve(new Response(c === 200 ? 'JPG' : 'no', { status: c, headers: { 'content-type': c === 200 ? 'image/jpeg' : 'text/plain' } })) }
  for (const [donde, f] of Object.entries(fuera)) if (String(u?.url ?? u).startsWith(donde)) return Promise.resolve(f(String(u?.url ?? u), o))
  if (!String(u).startsWith('https://publish.x.com/')) return red(u, o)
  if (!/status/.test(u)) return Promise.resolve(new Response('', { status: /fantasma/.test(u) ? 404 : 200 }))
  const id = decodeURIComponent(String(u)).match(/status\/(\d+)$/)[1]; return Promise.resolve(X[id] ? Response.json({ author_url: `https://x.com/${X[id][0]}`, author_name: X[id][2], html: `<p>${X[id][1]}</p>` }) : new Response('', { status: 404 }))
}
const { CONFIG } = await import('../../lib/juego/config.js'); CONFIG.moderacion = ['jefa']; CONFIG.semillas = ['Semilla']
const RUTAS = '../../app/(juego)/juego', API = { tarjeta: await import(`${RUTAS}/p/[p]/route.js`) }; for (const a of ['padron', 'nombres', 'estado', 'votos', 'ideas', 'foto', 'entrar']) API[a] = await import(`${RUTAS}/api/${a}/route.js`)
const { codigo, alta: escaño } = await import('../../lib/juego/pais.js'), { hash } = await import('../../lib/juego/urna.js'), { corte, favorito, reparte } = await import('../../lib/juego/recuento.js')
const donde = { ip: 0 }; let tuit = 100000
// c: el código que contesta. o: lo que contesta, si es JSON. b: tal cual. cab: las cabeceras
const pide = async (a, body, method = 'POST', query = {}) => {
  const headers = { 'x-forwarded-for': `10.0.${donde.ip >> 8}.${donde.ip++ & 255}`, host: 'x.es', 'content-type': 'application/json' }
  const r = await API[a][method](new Request(`https://x.es/${a}?${new URLSearchParams(query)}`, { method, headers, body: body && JSON.stringify(body) }), { params: Promise.resolve(query) }), b = await r.text()
  return { c: r.status, b, cab: Object.fromEntries(r.headers), ...(r.headers.get('content-type')?.includes('json') && { o: JSON.parse(b) }) }
}
const { dePersona } = await import('../../lib/juego/cabecera.js'), pagina = u => dePersona(u, 'https://x.es') // lo que lleva la página de cada persona
const clave = a => a.padEnd(20, '*'), como = (a, cosa, k = a) => ({ arroba: a, clave: clave(k), ...cosa })
const alta = a => escaño(a.toLowerCase(), a) // como si le hubieran nominado
const jura = async (arroba, k = arroba, texto, autor = arroba, mas) => { const id = String(++tuit); X[id] = [autor, texto ?? `Qué chulo esto. DNIA ${codigo(arroba, hash(clave(k)))}`]; return pide('padron', { arroba, clave: clave(k), url: `https://x.com/${autor}/status/${id}?s=20`, ...mas }) }
const vota = (k, a, c) => pide('votos', { clave: clave(k), a, c }), pais = async () => (await pide('estado', undefined, 'GET')).o
test.after(() => srv.close())
export { CONFIG, X, alta, caras, clave, codigo, como, corte, donde, favorito, fuera, h, hash, jura, n, pagina, pais, pedidas, pide, reparte, vota }
