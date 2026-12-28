// Cómo se escriben las cosas: arrobas, números y fechas
export const arroba = v => v.trim().replace(/^(https?:\/\/)?((www|mobile)\.)?(x|twitter)\.com\//i, '').replace(/^@+/, '').replace(/\W.*$/, '').slice(0, 15) // vale también el enlace de su perfil
export const misma = (a, b) => !!a && a.toLowerCase() === b?.toLowerCase()
export const num = x => x.toLocaleString('es', { useGrouping: 'always' })
export const cita = t => `«${t}»`
export const cuantos = (n, uno, varios) => `${num(n)} ${n === 1 ? uno : varios}`
const lapso = ms => { const m = Math.round(ms / 6e4); return m < 60 ? `${Math.max(1, m)} min` : m < 2880 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} días` }
export const hace = t => Date.now() - t < 6e4 ? 'ahora mismo' : `hace ${lapso(Date.now() - t)}`
