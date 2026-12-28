// Dónde cuelga el juego. El día que se abra se puede pasar a la raíz de la web: se deja en '' y se mueven las carpetas de app/(juego)/juego/
export const RAIZ = '/juego'
// Una dirección del juego: en('/dnia') → '/juego/dnia', en('/#gobierno') → '/juego#gobierno'
export const en = (ruta = '/') => (RAIZ + ruta).replace(/^(\/.+?)\/(?=[?#]|$)/, '$1')
// Sus imágenes, que están en public/juego/
export const imagen = nombre => `/juego/${nombre}`

// Todo lo que cambia sin tocar código. Lo leen la web y sus funciones.
export const CONFIG = {
  url: '', // dominio público, por ejemplo 'https://simcluster.es'. Vacío: usa el de la página.
  cierre: [2026, 12, 31, 20], // año, mes, día y hora de Madrid en que se cierran las urnas
  escrutinio: Number(globalThis.process?.env.ESCRUTINIO) || 5, // minutos que tarda en salir el Gobierno, cargo a cargo. La variable solo la usa la demo
  semillas: [], // arrobas que están desde el primer minuto, sin @: ['una', 'otra']. Entran solas en la primera visita.
  // Límites al día desde una misma conexión. persona: votos a una misma persona. conexion: votos en total. nominar: gente nueva.
  votos: { persona: 12, conexion: 2000, nominar: 40 },
  fotos: { dias: 28, tope: 300 }, // cada cuánto se vuelve a pedir la foto de X de cada persona y cuántas se piden al día como mucho. Con clave de Unavatar cuestan 0,01 $ cada una.
  // El cargo que sale de tus tuits. tuits: cuántos se leen a cada persona, que cuestan 0,005 $ cada uno. conexion: a cuánta gente se le leen al día desde una misma conexión. enlaces: cuántos tuits puede pegar quien no se ha podido leer, que son gratis.
  // Lo que se gasta en total se limita en dinero, en la consola de X. Cuando se acaba, la web pide los enlaces.
  lectura: { tuits: 10, conexion: 100, enlaces: 3, modelo: 'gpt-6.1-terra', esfuerzo: 'medium' },
  ideas: { maximo: 30, largo: 1000 }, // cuántas ideas para la web se pueden mandar al día desde una conexión y cuánto puede ocupar cada una
  nombres: { minimo: 3 }, // votos para cambiar el nombre de una provincia
  // Quien puede quitar a gente, retirar nombres de provincias y leer el buzón de ideas. Tienen que haber confirmado su arroba.
  moderacion: ['jgarcelan'],
}
