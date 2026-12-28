import { usaJuego } from './almacen.js'
import { Ir, suPagina } from './Ir.jsx'

const SECCIONES = [['/#juego', 'Votar'], ['/#gobierno', 'Gobierno'], ['/dnia', 'DNIA'], ['/ideas', 'Ideas']]

export function Cabecera({ aqui }) {
  const { yo } = usaJuego()
  return (
    <header className="cab">
      <Ir className="rotulo" a="/"><img src="/bandera.svg" width="60" height="40" alt="" /><span>Simcluster</span></Ir>
      <nav aria-label="Secciones">
        {SECCIONES.map(([ruta, texto]) => <Ir key={ruta} a={ruta} aria-current={ruta === aqui ? 'page' : undefined}>{texto}</Ir>)}
      </nav>
      <Ir id="yo" className={yo ? 'dentro' : ''} a={yo ? suPagina(yo.a) : '/dnia'}>{yo ? `@${yo.a}` : 'Ver mi cargo'}</Ir>
    </header>
  )
}
