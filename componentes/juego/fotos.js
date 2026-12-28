// La foto de perfil de X de cada persona. La guarda el servidor. Si se queda sin cupo, la pide tu navegador a unavatar.io, que da 25 al día por conexión.
import { useEffect } from 'react'
import { en } from '../../lib/juego/config.js'
import { ahora, usaJuego } from './almacen.js'
import { cajon } from './cajon.js'

const llegadas = cajon({}), pedidas = new Map() // por arroba en minúsculas

async function trae(u) {
  const r = await fetch(u, { signal: AbortSignal.timeout(12000) }); if (r.status === 404) return null
  if (!r.ok) throw new Error(r.status)
  return createImageBitmap(await r.blob())
}
// La foto de alguien, o null si no llega. Se pide una sola vez
export function fotoDeX(a) {
  const id = a.toLowerCase(); if (ahora().demo && id.startsWith('demo_')) return Promise.resolve(null)
  if (!pedidas.has(id)) {
    pedidas.set(id, trae(en(`/api/foto?a=${id}`)).catch(() => trae(`https://unavatar.io/x/${id}?fallback=false`)).catch(() => null)
      .then(f => { if (f) llegadas.pon({ ...llegadas.lee(), [id]: f }); return f }))
  }
  return pedidas.get(id)
}
// Las de varias personas, para dibujar un cartel: { arroba en minúsculas: foto }
export async function fotosDe(arrobas) { await Promise.all(arrobas.map(fotoDeX)); return llegadas.lee() }

// La foto de alguien si ya ha llegado. quiero: si hay que pedirla ya
export function usaFoto(a, quiero = true) {
  const sabe = usaJuego(j => j.listo || !!j.cerrado || j.gente.length > 0) // hasta entonces no se sabe si es la demo, que no tiene fotos
  useEffect(() => { if (a && quiero && sabe) fotoDeX(a) }, [a, quiero, sabe])
  return llegadas.usa(l => a && l[a.toLowerCase()])
}
