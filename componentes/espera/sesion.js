// Lo que sabe este navegador de ti. Quién eres lo dice una cookie que pone el servidor y que la página no puede leer;
// aquí se guarda lo último que contestó, para pintarlo sin esperar.
export function yo(v) {
  try {
    if (v === undefined) return JSON.parse(localStorage.lista ?? 'null')
    if (v) localStorage.lista = JSON.stringify(v)
    else localStorage.removeItem('lista')
  } catch { return null } // sin almacenamiento se puede seguir
}

// Llama a /api/lista. Devuelve [si ha ido bien, lo que contesta]. Buscar o leer tuits puede tardar
export async function pide(metodo, datos) {
  const lento = datos?.busca || datos?.enlace || datos?.sella
  const r = await fetch('/api/lista', {
    method: metodo,
    headers: { 'content-type': 'application/json' },
    ...(datos && { body: JSON.stringify({ clave: yo()?.clave, ...datos }) }),
    signal: AbortSignal.timeout(lento ? 115e3 : 2e4),
  })
  return [r.ok, await r.json()]
}

// Vale también el enlace de su perfil
export const limpia = t => t.trim().replace(/^(https?:\/\/)?((www|mobile)\.)?(x|twitter)\.com\//i, '').replace(/^@+/, '').replace(/\W.*$/, '').slice(0, 15)
export const mismaArroba = (a, b) => a?.toLowerCase() === b?.toLowerCase()
export const quieto = () => matchMedia('(prefers-reduced-motion:reduce)').matches
