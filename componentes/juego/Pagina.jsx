// Lo que rodea a cada página. clase: inicio, dnia, persona o ideas, que cambia los colores en estilos.css. aqui: la sección que se marca en la cabecera
import { usaJuego } from './almacen.js'
import { Cabecera } from './Cabecera.jsx'
import { Demo } from './Demo.jsx'
import { Pie } from './Pie.jsx'

export function Pagina({ clase, aqui, children }) {
  const { abierto } = usaJuego()
  return (
    <div className={`pagina ${clase}${abierto ? '' : ' cerrado'}`}>
      <Demo />
      <Cabecera aqui={aqui} />
      <main>{children}</main>
      <Pie />
    </div>
  )
}
