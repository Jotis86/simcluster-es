// Los tuits que se dejan escritos en X. El que demuestra que una cuenta es tuya lleva un número de DNIA que solo sale en ese navegador.
import { CARGOS } from './datos.js'
import { LEGISLATURA, PLAZO } from './tiempo.js'

export const QUE = 'Qué chulo esto, ¿no?'
const PAIS = 'República del Simcluster', numero = codigo => `\n\nDNIA ${codigo}`

// j: cómo está todo (vista.js). p: lo que es esa persona, que sale de j.puesto(a)
export const tuits = {
  mio(j, p) {
    const pide = j.abierto ? ' ¿Qué ministerio me das?' : '', firma = j.yo.j ? '' : numero(j.yo.codigo)
    if (p.propio) return `${QUE} Han leído mis tuits y en la ${PAIS} soy ${p.titulo}.${pide}${firma}`
    if (p.c && j.hayGobierno) return `${QUE} En el Gobierno del Simcluster de ${LEGISLATURA} me ha tocado ${p.frase}.${firma}`
    if (p.c) return `${QUE} En la ${PAIS} voy para ${p.frase}. Se cierra el ${PLAZO}.${firma}`
    return `${QUE} Me saco el DNIA de la ${PAIS}.${j.abierto ? ' ¿Me das un ministerio?' : ''}${firma}`
  },
  suyo(j, a, p) {
    if (p.propio) return `@${a} es ${p.titulo} en la ${PAIS}.${j.abierto ? ' ¿Qué ministerio le damos?' : ''}`
    if (j.hayGobierno) return p.c ? `@${a} tiene ${p.frase} en el Gobierno del Simcluster de ${LEGISLATURA}.` : `@${a} es ${p.titulo} en la ${PAIS}.`
    return p.c ? `@${a} va para ${p.frase} en la ${PAIS}.` : `¿Qué ministerio le damos a @${a} en la ${PAIS}?`
  },
  aviso: (a, c) => `@${a}, te he dado ${CARGOS[c][2]} en la ${PAIS}. ¿Aceptas?`,
  no: codigo => `No quiero cargo en la ${PAIS}.${numero(codigo)}`,
}
