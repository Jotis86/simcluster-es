// Mira en X quién escribió un tuit y qué dice, con su API pública de incrustados (oEmbed), que es gratis y no pide clave.
export async function autorDe(enlace) {
  let id; try { const u = new URL(String(enlace).trim()); if (/^(www\.|mobile\.)?(x|twitter)\.com$/.test(u.hostname)) id = u.pathname.match(/\/status\/(\d{5,20})/)?.[1] } catch { /* no es un enlace */ }
  if (!id) return { error: 'Pega el enlace de tu tuit. Empieza por https://x.com/' }
  let r
  try { r = await fetch(`https://publish.x.com/oembed?omit_script=1&hide_thread=1&url=${encodeURIComponent(`https://x.com/i/status/${id}`)}`, { signal: AbortSignal.timeout(8000) }) } catch { return { error: 'X no responde. Inténtalo dentro de un minuto.' } }
  if (r.status === 404 || r.status === 403) return { error: 'X no enseña ese tuit. Si tu cuenta es privada o lo acabas de publicar, espera un poco o ábrela un momento.' }
  if (!r.ok) return { error: 'X no responde. Inténtalo dentro de un minuto.' }
  const j = await r.json().catch(() => null)
  return j?.author_url ? { id, autor: j.author_url.split('/').pop(), nombre: String(j.author_name ?? ''), html: String(j.html), texto: texto(String(j.html)) } : { error: 'X no responde. Inténtalo dentro de un minuto.' }
}
// El texto del tuit, sin etiquetas ni enlaces
const SIGNOS = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
export const texto = html => (html.match(/<p[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '').replace(/<br\s*\/?>/g, ' ').replace(/<a [^>]*>(?:pic\.twitter\.com|https?:)[^<]*<\/a>/g, ' ').replace(/<[^>]*>/g, '')
  .replace(/&(#x?)?(\w+);/g, (t, n, k) => n ? String.fromCodePoint(Math.min(parseInt(k, n === '#' ? 10 : 16) || 32, 0x10ffff)) : SIGNOS[k] ?? t).replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim().slice(0, 280)
// Si una cuenta existe. Ante la duda, sí: que X falle no puede impedir votar.
export async function existe(arroba) {
  if (process.env.JURA_DE_PEGA) return true
  try { return (await fetch(`https://publish.x.com/oembed?omit_script=1&url=${encodeURIComponent(`https://x.com/${arroba}`)}`, { signal: AbortSignal.timeout(5000) })).status !== 404 } catch { return true }
}
