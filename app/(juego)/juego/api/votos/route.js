// Darle un ministerio a alguien. No hace falta registro: hay un voto por navegador y persona, y se puede cambiar. Si la persona no estaba, entra: así se nomina.
// Con GET, ?a=arroba, y cuando ya hay Gobierno, quién le dio cada ministerio.
import { CONFIG } from '../../../../../lib/juego/config.js'
import { CARGOS } from '../../../../../lib/juego/datos.js'
import { cierre, dia } from '../../../../../lib/juego/tiempo.js'
import { existe } from '../../../../../lib/juego/jura.js'
import { alta, esSuyo, limpia, quienNombro, visible, votosDe } from '../../../../../lib/juego/pais.js'
import { admite, atiende, cache, leeCuerpo, no, si, urna } from '../../../../../lib/juego/urna.js'

export const GET = atiende(async pet => {
  const id = limpia(new URL(pet.url).searchParams.get('a'))?.toLowerCase(); if (!id) return no(400, 'Falta la arroba.')
  if (!urna) return no(503, 'Todavía no está abierto.')
  const nombran = await quienNombro(id); if (!nombran) return no(403, `Se sabrá el ${dia(cierre())}.`)
  return si({ nombran }, cache(30))
})

export const POST = atiende(async pet => {
  const datos = await leeCuerpo(pet), { k, ip } = await admite(pet, datos, 'votos', CONFIG.votos.conexion)
  const { c } = datos, a = limpia(datos.a), id = a?.toLowerCase(), t = Date.now()
  if (t >= cierre()) return no(409, 'Las urnas ya están cerradas.')
  if (!a) return no(400, 'Eso no es una arroba de X. Solo letras, números y guion bajo, hasta 15.')
  if (!Object.hasOwn(CARGOS, c ?? '')) return no(400, 'Ese ministerio no existe.')

  let v = await urna.lee('padron', id), nueva = false
  if (v && !visible(v)) return no(409, `@${v.a} ha preferido no participar.`)
  if (v && esSuyo(v, k)) return no(400, 'No te puedes votar. Pide que te voten.')
  const llave = `${k}:${id}`, previo = v && await urna.lee('votos', llave)
  if (!previo && await urna.intentos(`voto:${id}:${ip}`) > CONFIG.votos.persona) return no(429, `Desde tu conexión ya se ha votado mucho a @${v?.a ?? a}. Prueba mañana.`)
  if (!v || v.m) {
    if (await urna.intentos(`nomina:${ip}`) > CONFIG.votos.nominar) return no(429, 'Ya has nominado a mucha gente hoy. Sigue mañana.')
    if (!v && !await existe(a)) return no(404, `En X no hay ninguna cuenta @${a}.`)
    v = await alta(id, a, v); nueva = true
  }

  if (previo?.c !== c) {
    await urna.guarda('votos', llave, { k, id, c, t }); await urna.suma('cuentas', `${id}:${c}`, 1); if (previo) await urna.suma('cuentas', `${id}:${previo.c}`, -1)
    if (await urna.nueva('votantes', k, 1)) await urna.suma('cuentas', '*', 1)
    await urna.guarda('ultimos', await urna.siguiente('ultimos') % 16, { t, a: v.a, c, ...(nueva && { nueva: 1 }) })
  }
  return si({ n: v.n, a: v.a, votos: await votosDe(id) })
})
