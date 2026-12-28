// Leer en X el perfil y los últimos tuits de una arroba, con la clave de la app. Son públicos, así que nadie tiene que entrar con su cuenta.
import { GEO } from '../comun/geo.js'
import { autorDe } from './jura.js'
import { hash } from './urna.js'

const API = 'https://api.x.com/2', env = process.env
export const hayX = () => !!env.X_BEARER_TOKEN || !!env.JURA_DE_PEGA
export const firma = s => hash(`x:${env.X_BEARER_TOKEN ?? ''}:${s}`)

async function pide(ruta, ms = 8000) {
  const r = await fetch(API + ruta, { headers: { authorization: `Bearer ${env.X_BEARER_TOKEN}` }, signal: AbortSignal.timeout(ms) }); if (r.ok) return r.json()
  const tipo = (await r.json().catch(() => null))?.type?.split('/').pop() ?? '' // sinSaldo: se han acabado los créditos o se ha llegado al gasto máximo puesto en la consola. Reintentar no sirve de nada
  throw Object.assign(new Error(`X ha contestado ${r.status} ${tipo}`), { sinSaldo: r.status === 402 || ['credits-depleted', 'spend-cap-reached', 'usage-capped'].includes(tipo) })
}
const CAMPOS = 'user.fields=profile_image_url,location,description,protected,public_metrics'
const quien = d => ({ id: d.id, a: d.username, nombre: d.name ?? '', lugar: d.location ?? '', bio: d.description ?? '', privada: !!d.protected, foto: d.profile_image_url?.replace(/_normal(?=\.\w+$)/, '_400x400'), siguen: d.public_metrics?.followers_count ?? 0, sigue: d.public_metrics?.following_count ?? 0 })
export const x = { // en un objeto para que la demo pueda poner su propio X
  // null si esa cuenta no existe o está suspendida. Cuesta 0,01 $
  async perfil(a) {
    const { data: d } = await pide(`/users/by/username/${a}?${CAMPOS}`); return d ? quien(d) : null
  },
  // Cada tuit leído cuesta 0,005 $. Si casi todo eran retuits y llegan pocos, se pide una vez más, sin pasar nunca de los que se querían. Con desde, solo los de esa fecha en adelante.
  async tuits({ id }, cuantos, desde) {
    const trae = (n, sigue = '') => pide(`/users/${id}/tweets?max_results=${n}&exclude=retweets${desde ? `&start_time=${new Date(desde).toISOString()}` : ''}${sigue && `&pagination_token=${sigue}`}`)
    const { data: l = [], meta } = await trae(cuantos), faltan = cuantos - l.length
    if (l.length < 5 && faltan >= 5 && meta?.next_token) l.push(...(await trae(faltan, meta.next_token).catch(() => ({}))).data ?? [])
    return l.map(t => t.text)
  },
  // A quién sigue una cuenta ('following') o quién la sigue ('followers'), con su perfil. Cada persona cuesta 0,01 $. Si X se corta a medias, devuelve lo que ya haya llegado, que está pagado.
  async lista({ id }, que, cuantas) {
    const l = []; let sigue = ''
    do {
      const r = await pide(`/users/${id}/${que}?max_results=${Math.min(1000, cuantas - l.length)}&${CAMPOS}${sigue && `&pagination_token=${sigue}`}`, 30_000).catch(e => { if (!l.length) throw e; return {} })
      l.push(...(r.data ?? []).map(quien)); sigue = r.data?.length ? r.meta?.next_token : ''
    } while (sigue && l.length < cuantas)
    return l
  },
  tuit: autorDe, // el de un enlace, gratis
  async foto(u) {
    if (!u || new URL(u).hostname !== 'pbs.twimg.com') return null
    const r = await fetch(u, { signal: AbortSignal.timeout(5000) }), m = r.headers.get('content-type')?.split(';')[0], b = r.ok && /^image\/(jpeg|png|webp)$/.test(m) && Buffer.from(await r.arrayBuffer()); return b && b.length < 4e5 ? { m, d: b.toString('base64') } : null
  },
}

// De lo que pone en «Ubicación» a una provincia. Si no está claro, 0 y se le pregunta.
const CIUDADES = {
  '01': 'vitoria,gasteiz,araba', '03': 'elche,elx,benidorm,alcoy,torrevieja,alacant,denia,orihuela', '04': 'roquetas de mar,el ejido', '06': 'merida', '07': 'mallorca,palma,ibiza,eivissa,menorca,baleares,balears,formentera', '08': 'bcn,hospitalet,badalona,terrassa,sabadell,mataro,sant cugat,sitges,manresa,igualada',
  10: 'plasencia', 11: 'jerez,algeciras,san fernando,chiclana', 12: 'castellon,castello', 15: 'coruna,a coruna,la coruna,santiago de compostela,ferrol,compostela', 17: 'gerona,girona,figueres', 18: 'motril', 20: 'san sebastian,donosti,donostia,gipuzkoa,irun', 24: 'ponferrada', 25: 'lerida,lleida', 26: 'logrono,rioja',
  28: 'alcala de henares,mostoles,getafe,leganes,alcorcon,pozuelo,las rozas,majadahonda,fuenlabrada,alcobendas,torrejon', 29: 'marbella,fuengirola,torremolinos,benalmadena,estepona', 30: 'cartagena,lorca', 31: 'pamplona,iruna,nafarroa,tudela', 32: 'orense,ourense', 33: 'gijon,xixon,oviedo,aviles,asturies', 35: 'las palmas,gran canaria,lanzarote,fuerteventura', 36: 'vigo',
  38: 'tenerife,la laguna,la palma', 39: 'santander', 41: 'dos hermanas', 43: 'reus,salou', 46: 'vlc,gandia,sagunto,sagunt', 48: 'bilbao,bilbo,bizkaia,barakaldo,getxo', 50: 'zgz',
}
const llano = s => ` ${s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, ' ').trim()} `
const LUGARES = Object.entries(GEO).flatMap(([p, { n }]) => [...n.split('/'), ...(CIUDADES[p]?.split(',') ?? [])].map(t => [llano(t), p]))
export function provinciaDe(lugar) {
  const t = llano(lugar); if (/ (mexico|argentina|venezuela|chile|colombia|peru|ecuador|ohio|usa|cuba|bolivia|yucatan|philippines) /.test(t)) return 0
  return LUGARES.map(([n, p]) => [t.indexOf(n), -n.length, p]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0]?.[2] ?? 0
}
