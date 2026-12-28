// Con el enlace de un tuit se comprueba que la cuenta es tuya. al: qué se hace con él. Si falla, sale el motivo
import { useState } from 'react'

export function PegaEnlace({ al }) {
  const [error, ponError] = useState(''), [mirando, ponMirando] = useState(false)
  async function manda(e) {
    e.preventDefault(); const { value } = e.currentTarget.elements['enlace-tuit']; ponMirando(true); ponError('')
    try { await al(value) } catch (x) { ponError(x.message); ponMirando(false) }
  }
  return (
    <form className="en-linea" onSubmit={manda}>
      <label htmlFor="enlace-tuit">Enlace del tuit</label>
      <input id="enlace-tuit" type="url" required placeholder="https://x.com/" autoComplete="off" />
      <button className="boton" disabled={mirando}>Comprobar</button>
      <p className="error" role="alert">{error}</p>
    </form>
  )
}
