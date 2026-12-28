// La única fecha que importa: cuándo se cierran las urnas, con la hora de Madrid. Lo usan el servidor y la web.
import { CONFIG } from './config.js'

const F = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
const partes = t => Object.fromEntries(F.formatToParts(t).map(p => [p.type, +p.value]))
export function enMadrid(a, m, d, h) { const u = Date.UTC(a, m - 1, d, h), p = partes(u); return u - (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - u) }
export const cierre = () => Number(globalThis.process?.env.CIERRE) || enMadrid(...CONFIG.cierre) // la variable solo la usa la demo
export const dia = t => new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' }).format(t)
export const hora = t => new Intl.DateTimeFormat('es', { hour: 'numeric', minute: '2-digit', timeZone: 'Europe/Madrid' }).format(t)
export const PLAZO = dia(enMadrid(...CONFIG.cierre))
export const LEGISLATURA = CONFIG.cierre[0] + 1 // el Gobierno que sale el 31 de diciembre es el del año siguiente
