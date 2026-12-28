import { PROVINCIAS as TODAS } from '../comun/provincias.js'

// Código INE → [nombre oficial en el Simcluster, frase, rótulo del mapa partido con |]. Los nombres se cambian en lib/comun/provincias.js
export const PROVINCIAS = Object.fromEntries(Object.entries(TODAS).filter(([p]) => p !== '00').map(([p, [, ...suyo]]) => [p, suyo]))

// El Gobierno: código → [nombre, nombre corto, cómo se dice en una frase]. La Presidencia va la primera.
export const CARGOS = {
  pre: ['Presidencia', 'Presidencia', 'la Presidencia'],
  keb: ['Consumo y Kebabs', 'Kebabs', 'el Ministerio de Consumo y Kebabs'],
  lin: ['Defensa frente a LinkedIn', 'LinkedIn', 'el Ministerio de Defensa frente a LinkedIn'],
  hac: ['Hacienda y Tokens', 'Tokens', 'el Ministerio de Hacienda y Tokens'],
  mem: ['Cultura y Memes', 'Memes', 'el Ministerio de Cultura y Memes'],
  rev: ['Justicia y Code Review', 'Code Review', 'el Ministerio de Justicia y Code Review'],
  des: ['Transportes y Deploys en Viernes', 'Deploys', 'el Ministerio de Transportes y Deploys en Viernes'],
  obr: ['Ciencia y Side Projects', 'Side Projects', 'el Ministerio de Ciencia y Side Projects'],
  rep: ['Interior y Localhost', 'Localhost', 'el Ministerio de Interior y Localhost'],
}
export const TODOS = Object.keys(CARGOS)
export const cartera = c => c === 'pre' ? 'la Presidencia' : CARGOS[c][0]

// Los puestos que se reparten. Llevan las dos formas y cada persona elige la suya en su DNIA; quien no elige sale con las dos.
export const PUESTOS = ['Director/a General', 'Subdirector/a General', 'Secretario/a de Estado', 'Secretario/a General', 'Subsecretario/a', 'Embajador/a', 'Cónsul', 'Agregado/a', 'Inspector/a General', 'Comisario/a', 'Delegado/a del Gobierno', 'Alto/a Comisionado/a', 'Interventor/a', 'Registrador/a', 'Notario/a', 'Defensor/a', 'Consejero/a', 'Fiscal', 'Portavoz', 'Cronista Oficial']
// g: 'a' (Directora), 'o' (Director) o nada (Director/a)
export const forma = (t, g) => g === 'a' ? t.replace(/[oe]?\/a\b/g, 'a') : g === 'o' ? t.replace(/\/a\b/g, '') : t
export const ministra = c => c === 'pre' ? 'Presidente/a' : `Ministro/a de ${CARGOS[c][0]}`

// El cargo que tiene cada cual mientras nadie le da un ministerio. Sale de su arroba, así que siempre es el mismo.
export const PROVISIONALES = [
  'Secretario/a de Estado de Tabuladores',
  'Director/a General de Ramas sin Fusionar',
  'Embajador/a ante Stack Overflow',
  'Secretario/a de Estado de Dominios Comprados y sin Usar',
  'Subsecretario/a de Pestañas Abiertas',
  'Director/a General de En Mi Máquina Funciona',
  'Comisario/a de Tokens Perdidos',
  'Alto/a Comisionado/a para el Modo Oscuro',
  'Secretario/a de Estado de Reuniones que Eran un Mensaje',
  'Delegado/a del Gobierno en Localhost',
  'Inspector/a General de Café de Especialidad',
  'Subdirector/a General de Estimaciones Optimistas',
  'Secretario/a de Estado de Prompts en Mayúsculas',
  'Inspector/a de Suscripciones Olvidadas',
  'Director/a General de Variables Llamadas data2',
  'Consejero/a de Cañas Después del Meetup',
  'Registrador/a de Side Projects sin Lanzar',
  'Secretario/a de Estado de Teclados Mecánicos',
  'Conservador/a de Pegatinas para el Portátil',
  'Defensor/a del Pato de Goma',
  'Secretario/a de Estado de Commits que Dicen «arreglos»',
  'Director/a General de Cookies Aceptadas sin Leer',
  'Cronista Oficial del Meme en Baja Resolución',
  'Subdelegado/a del Puerto 3000',
  'Cónsul en el Puerto 8080',
  'Secretario/a de Estado de Hilos de Más de Tres Tuits',
  'Director/a General de Tráfico de Webhooks',
  'Catedrático/a de Regex',
  'Interventor/a de GPUs Agotadas',
  'Secretario/a de Estado de los Viernes por la Tarde',
  'Defensor/a de Servidores Abandonados',
  'Subdirector/a General de Benchmarks Favorables',
  'Portavoz de la Comisión de Alucinaciones',
  'Delegado/a Especial para Excel con Macros',
  'Secretario/a de Estado de Esto en una Tarde Está',
  'Subinspector/a de Puntos y Comas Perdidos',
  'Comisario/a de Aguas de Data Lakes',
  'Director/a General de Contraseñas en un Pósit',
  'Cónsul en San Francisco, en Remoto',
  'Interventor/a de Landings',
  'Registrador/a de Repos Privados',
  'Director/a General de Actualizaciones Pospuestas',
  'Guarda Mayor de node_modules',
  'Tasador/a de Dominios .ai',
  'Secretario/a de Estado de Demos que Fallan en Directo',
  'Agregado/a de Code Review',
  'Notario/a de Nombres de Variables',
  'Secretario/a de Estado de Llamadas con la Cámara Apagada',
  'Asesor/a de Estimación en Croquetas',
  'Cronista Oficial de Prototipos',
  'Portavoz de la Nube',
  'Secretario/a de Estado de Siestas con Agentes Trabajando',
  'Director/a General de Notificaciones Silenciadas',
  'Comisario/a de Fechas en Formato Americano',
  'Gerente de Cargadores Prestados',
  'Secretario/a de Estado de Newsletters sin Abrir',
  'Embajador/a en LinkedIn',
  'Director/a General de Copias de Seguridad que Nadie Ha Probado',
  'Secretario/a de Estado de Tortilla con Cebolla',
  'Inspector/a General de Conflictos de Merge',
  'Subdirector/a General de Ideas de Madrugada',
  'Secretario/a de Estado de Auriculares con Cancelación',
  'Fiscal de Ventiladores al Cien por Cien',
  'Director/a General de Funciona, No lo Toques',
]
export function provisional(arroba) { // FNV-1a: reparte bien nombres parecidos
  let h = 2166136261; for (const c of arroba.toLowerCase()) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; return PROVISIONALES[(h >>> 0) % PROVISIONALES.length]
}
