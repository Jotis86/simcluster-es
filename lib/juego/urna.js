// Dónde se guarda todo. En producción, Redis por HTTP (Upstash, desde el Marketplace de Vercel);
// en local, un fichero. Sin ninguna de las dos cosas el país está cerrado y la web lo dice.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

const URL_ = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL
const TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN
const FICHERO = process.env.URNA_FICHERO
export const hash = s => createHash('sha256').update(`${process.env.URNA_SAL ?? 'simcluster'}:${s}`).digest('hex').slice(0, 32)

async function redis(...orden) {
  const r = await fetch(URL_, { method: 'POST', headers: { authorization: `Bearer ${TOKEN}`, 'content-type': 'application/json' }, body: JSON.stringify(orden) })
  const j = await r.json()
  if (!r.ok || j.error) throw new Error(`Redis: ${j.error ?? r.status}`)
  return j.result
}

// Cada tabla es un hash de Redis: padron, votos, votantes, cuentas, ultimos, acta, nombran, nombres, votos-nombres, fotos e ideas.
const enRedis = {
  lee: async (tabla, k) => { const v = await redis('HGET', tabla, String(k)); return v ? JSON.parse(v) : null },
  guarda: (tabla, k, v) => redis('HSET', tabla, String(k), JSON.stringify(v)),
  nueva: async (tabla, k, v) => await redis('HSETNX', tabla, String(k), JSON.stringify(v)) === 1,
  borra: (tabla, ...k) => k.length ? redis('HDEL', tabla, ...k.map(String)) : 0,
  todas: async tabla => (await redis('HVALS', tabla)).map(v => JSON.parse(v)),
  recorre: async tabla => { // como todas, pero por páginas: la de votos puede ser muy grande para traerla de una vez
    const r = new Map(); let c = '0'
    do { const [sigue, l] = await redis('HSCAN', tabla, c, 'COUNT', 2000); for (let i = 0; i < l.length; i += 2) r.set(l[i], l[i + 1]); c = String(sigue) } while (c !== '0')
    return [...r.values()].map(v => JSON.parse(v))
  },
  varias: async (tabla, ks) => (await redis('HMGET', tabla, ...ks)).map(v => v ? JSON.parse(v) : null),
  suma: (tabla, k, n) => redis('HINCRBY', tabla, k, n), // un contador: no hace falta leer antes de escribir
  cuentas: async tabla => { const l = await redis('HGETALL', tabla) ?? [], r = {}; for (let i = 0; i < l.length; i += 2) r[l[i]] = Number(l[i + 1]); return r },
  siguiente: k => redis('INCR', `num:${k}`),
  intentos: async k => { const n = await redis('INCR', `ip:${k}`); if (n === 1) await redis('EXPIRE', `ip:${k}`, 86400); return n },
  turno: async (k, s) => await redis('SET', `turno:${k}`, '1', 'NX', 'EX', s) === 'OK', // true para uno solo cada s segundos
}
const lee = () => { try { return JSON.parse(readFileSync(FICHERO, 'utf8')) } catch { return {} } }
const cambia = f => { const t = lee(), r = f(t); mkdirSync(dirname(FICHERO), { recursive: true }); writeFileSync(FICHERO, JSON.stringify(t)); return r }
const { cuenta, turnos } = globalThis.urnaDeFichero ??= { cuenta: new Map(), turnos: new Map() } // global: Next.js carga este módulo una vez por cada ruta
const enFichero = {
  lee: async (tabla, k) => lee()[tabla]?.[k] ?? null,
  guarda: async (tabla, k, v) => cambia(t => { (t[tabla] ??= {})[k] = v }),
  nueva: async (tabla, k, v) => cambia(t => { const h = t[tabla] ??= {}; if (Object.hasOwn(h, k)) return false; h[k] = v; return true }),
  borra: async (tabla, ...ks) => cambia(t => { for (const k of ks) delete t[tabla]?.[k] }),
  todas: async tabla => Object.values(lee()[tabla] ?? {}),
  recorre: async tabla => Object.values(lee()[tabla] ?? {}),
  varias: async (tabla, ks) => ks.map(k => lee()[tabla]?.[k] ?? null),
  suma: async (tabla, k, n) => cambia(t => { const h = t[tabla] ??= {}; return h[k] = (h[k] ?? 0) + n }),
  cuentas: async tabla => ({ ...lee()[tabla] }),
  siguiente: async k => cambia(t => { const h = t.num ??= {}; return h[k] = (h[k] ?? 0) + 1 }),
  intentos: async k => { cuenta.set(k, (cuenta.get(k) ?? 0) + 1); return cuenta.get(k) },
  turno: async (k, s) => { const t = Date.now(); if (turnos.get(k) > t) return false; turnos.set(k, t + s * 1000); return true },
}
export const urna = URL_ && TOKEN ? enRedis : FICHERO ? enFichero : null

// Lo que contestan las funciones. `throw no(400, '…')` corta en cualquier sitio, y atiende lo contesta tal cual.
export const si = (o, cabeceras) => Response.json(o, { headers: cabeceras })
export const no = (codigo, error, mas) => Response.json({ error, ...mas }, { status: codigo })
export const atiende = f => async (pet, ruta) => {
  try { return await f(pet, ruta) } catch (e) { if (e instanceof Response) return e; throw e }
}
export const cache = (s = 10) => ({ 'cache-control': `s-maxage=${s}, stale-while-revalidate=${s * 2}` })

// Lo que manda la web. Sin cuerpo vale, y cada función dice qué le falta.
export async function leeCuerpo(pet) {
  const t = await pet.text(); if (!t) return {}
  try { return JSON.parse(t) ?? {} } catch { throw no(400, 'JSON no válido.') }
}
// Comprueba lo común a todo lo que se envía y dice quién lo manda: { k: hash de la clave del navegador, ip: hash de la conexión }
export async function admite(pet, datos, tabla, maximo) {
  if (!urna) throw no(503, 'Todavía no está abierto.')
  const clave = String(datos.clave ?? ''); if (clave.length < 16) throw no(400, 'Recarga la página y vuelve a intentarlo.')
  const ip = hash(String(pet.headers.get('x-forwarded-for') ?? '').split(',')[0].trim()) // nunca en claro
  if (await urna.intentos(`${tabla}:${ip}`) > maximo) throw no(429, 'Demasiados envíos desde tu conexión. Prueba mañana.')
  return { k: hash(clave), ip }
}
