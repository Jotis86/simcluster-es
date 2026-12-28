import { arroba } from '../../lib/juego/textos.js'
import { miraA, usaJuego } from './almacen.js'
import { avisa } from './avisos.js'

export const QUE_LEEMOS = 'Leemos tus últimos tuits públicos con una IA de OpenAI y no los guardamos. No tienes que entrar en tu cuenta.'

export function PideArroba() {
  const { soy, dnia } = usaJuego().tuyo, puesta = soy || dnia.arroba
  const manda = e => { e.preventDefault(); const a = arroba(e.currentTarget.elements.arroba.value); if (a) miraA(a); else avisa('Escribe tu arroba de X.') }
  return (
    <form className="en-linea" onSubmit={manda}>
      <label htmlFor="arroba">Tu arroba en X</label>
      <input key={puesta} id="arroba" maxLength={60} required spellCheck={false} autoCapitalize="none" autoComplete="off" placeholder="@" defaultValue={puesta} />
      <button className="boton amarillo">Ver mi cargo</button>
    </form>
  )
}
