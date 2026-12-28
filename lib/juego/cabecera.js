// Lo que enseña X al compartir algo del juego: la página de una persona o una provincia.
import { en, imagen } from './config.js'
import { CARGOS, PROVINCIAS, forma, provisional } from './datos.js'
import { limpia, suCargo, visible, votosDe } from './pais.js'
import { favorito, suma } from './recuento.js'
import { PLAZO } from './tiempo.js'
import { urna } from './urna.js'

// De dónde ha llegado la petición, que es a donde apuntan las imágenes: https://ejemplo.es
export const deDonde = cabeceras => `https://${String(cabeceras.get('x-forwarded-host') ?? cabeceras.get('host')).replace(/[^\w.:-]/g, '')}`

// { a, titulo, descripcion, imagen, cargo, porque }, o null si eso no es una arroba. cargo y porque, solo si le ha salido de sus tuits: quien ha mirado qué le toca y aún no tiene escaño no está en el padrón, pero su página sí lo enseña
export async function dePersona(u, web) {
  const a = limpia(u), id = a?.toLowerCase(); if (!a) return null
  const v = await urna?.lee('padron', id).catch(() => null), votos = visible(v) ? await votosDe(id) : {}, c = favorito(votos), n = suma(votos)
  const acta = urna && await urna.lee('acta', 'final').catch(() => null), suyo = visible(v) && suCargo(v), quien = `@${visible(v) ? v.a : a}`
  const titulo = acta ? `${quien} en el Simcluster`
    : suyo ? `${quien}, ${forma(suyo[0], v.g)}`
    : c ? `${quien} va para ${CARGOS[c][2]}`
    : `${quien}, ${forma(provisional(a), v?.g)}`
  const descripcion = acta ? 'Mira qué cargo tiene en el Gobierno del Simcluster y quién se lo dio.'
    : suyo ? `${suyo[1]}. ¿Qué ministerio le das tú? Se cierra el ${PLAZO}.`
    : c ? `Lleva ${n} ${n === 1 ? 'voto' : 'votos'}. ¿Qué ministerio le das tú? Se cierra el ${PLAZO}.`
    : 'Es su cargo provisional en la República del Simcluster. ¿Le das un ministerio?'
  return { a, titulo, descripcion, imagen: `${web}${en(`/api/foto?a=${id}&o=1`)}`, ...(suyo && { cargo: suyo[0], porque: suyo[1] }) }
}

// { titulo, descripcion, imagen, va }. va: a dónde pasa la gente que pulsa
export function deProvincia(p, web) {
  const esta = Object.hasOwn(PROVINCIAS, p)
  return {
    titulo: esta ? `${PROVINCIAS[p][0]}, en la República del Simcluster` : 'República del Simcluster',
    descripcion: 'Sale la cara de alguien de tech e IA de España y le das un ministerio. El 31 de diciembre hay Gobierno.',
    imagen: web + imagen(esta ? `og/${p}.png` : 'og.png'), va: en(esta ? `/?p=${p}` : '/'),
  }
}
