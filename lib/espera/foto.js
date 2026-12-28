// La foto de perfil de X. Unavatar da pocas al día por conexión, así que la primera se guarda y sirve para la página y para la tarjeta. Al quitarse de la lista se borra
import { get, put } from '@vercel/blob'

export async function foto(a) {
  const nombre = `foto-${a.toLowerCase()}`, k = process.env.UNAVATAR_KEY
  try {
    const f = await get(nombre, { access: 'private', abortSignal: AbortSignal.timeout(5000) }); if (f) return { tipo: f.blob.contentType, b: Buffer.from(await new Response(f.stream).arrayBuffer()) }
    const r = await fetch(`https://unavatar.io/x/${a}?fallback=false`, { headers: k ? { 'x-api-key': k } : {}, signal: AbortSignal.timeout(6000) }), tipo = r.headers.get('content-type')?.split(';')[0]
    if (!r.ok || !/^image\/(jpeg|png|webp)$/.test(tipo)) { console.error('Sin foto:', r.status, 'quedan', r.headers.get('x-rate-limit-remaining')); return null }
    const b = Buffer.from(await r.arrayBuffer()); if (b.length > 1e6) return null
    await put(nombre, b, { access: 'private', contentType: tipo, addRandomSuffix: false, allowOverwrite: true, abortSignal: AbortSignal.timeout(8000) }); return { tipo, b }
  } catch (e) { console.error('Sin foto:', e.message); return null }
}
