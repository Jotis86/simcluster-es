// Qué provincia se está mirando, si se mira alguna. Va en la dirección, para poder compartirlo: /?p=44
import { useEffect } from 'react'
import { GEO } from '../../lib/comun/geo.js'
import { en } from '../../lib/juego/config.js'
import { cajon } from './cajon.js'

const mirada = cajon('')
export const usaMirada = mirada.usa

export function miraProvincia(p = '') {
  history.replaceState(null, '', en(p ? `/?p=${p}` : '/')); document.activeElement?.blur(); mirada.pon(p)
  // Si la ficha queda fuera de la pantalla, se baja hasta ella. En una pantalla estrecha va debajo del mapa, y se deja a media altura para que se vean los dos
  const { top } = document.getElementById('lado').getBoundingClientRect(), estrecha = matchMedia('(max-width:1100px)').matches
  if (top < 0 || (estrecha && top > innerHeight * .5)) scrollBy({ top: top - (estrecha ? innerHeight * .4 : 16) })
}
// Al abrir la portada se mira la que diga la dirección
export function usaProvinciaDeLaDireccion() {
  useEffect(() => { const p = new URLSearchParams(location.search).get('p'); mirada.pon(Object.hasOwn(GEO, p) ? p : '') }, [])
  return mirada.usa()
}
