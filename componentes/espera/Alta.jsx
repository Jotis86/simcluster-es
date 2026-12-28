import { Provincias } from './Provincias.jsx'
import { limpia } from './sesion.js'
import { NOTAS } from './useLista.jsx'

export function Alta({ lista, rotulo }) {
  const aviso = lista.avisos.alta ?? { texto: NOTAS.alta }
  const datos = e => Object.fromEntries(new FormData(e.currentTarget))
  const escribe = e => { const { arroba, provincia } = datos(e); lista.escribe({ arroba: limpia(arroba), provincia }) }
  const manda = e => { e.preventDefault(); const { arroba, provincia } = datos(e); lista.apunta(arroba, provincia) }

  return (
    <form noValidate onInput={escribe} onSubmit={manda}>
      <label htmlFor="arroba">{rotulo}</label>
      <input id="arroba" className="entero" name="arroba" placeholder="@tu_arroba" autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={60} required aria-describedby="aviso" />
      <label htmlFor="provincia">Tu provincia</label>
      <Provincias id="provincia" aria-describedby="aviso" />
      <button className="boton" disabled={lista.ocupado}>Apúntame</button>
      <p id="aviso" role="status" className={aviso.mal ? 'mal' : ''}>{aviso.texto}</p>
    </form>
  )
}
