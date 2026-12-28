// Llevarse una imagen o contarlo en X
import { CONFIG, en } from '../../lib/juego/config.js'
import { avisa } from './avisos.js'

const png = lienzo => new Promise(ok => lienzo.toBlob(ok, 'image/png'))
export async function baja(lienzo, nombre) {
  const u = URL.createObjectURL(await png(lienzo)), a = Object.assign(document.createElement('a'), { href: u, download: nombre })
  a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000)
}

// La dirección pública de una página del juego. En local no hay, y el tuit sale sin enlace
const direccion = ruta => { const b = CONFIG.url || (/^(localhost|127\.)/.test(location.hostname) ? '' : location.origin); return b && b + en(ruta) }
const borrador = texto => `https://x.com/intent/post?text=${encodeURIComponent(texto)}`
export function tuitea(frase, ruta) { const web = ruta && direccion(ruta); window.open(borrador(frase + (web ? `\n\n${web}` : '')), '_blank', 'noopener') }

// En el móvil abre el menú de compartir. En el ordenador copia la imagen y abre X con el texto escrito
export async function publica(lienzo, nombre, frase, invita, ruta) {
  const web = direccion(ruta), texto = frase + (web && `\n\n${invita}: ${web}`), f = new File([await png(lienzo)], nombre, { type: 'image/png' })
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f], text: texto }).catch(() => {})
  let copiada = false
  try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': f })]); copiada = true } catch { await baja(lienzo, nombre) }
  window.open(borrador(texto), '_blank', 'noopener')
  avisa(copiada ? 'Imagen copiada. Pégala en el tuit.' : 'Imagen descargada. Adjúntala en el tuit.', borrador(texto), 'Abrir X')
}
