'use client'
// El DNIA. Con tu arroba se rellena solo con lo que pone en tu perfil de X, se leen tus tuits y sale el cargo. Si no se pueden leer, pegas enlaces de los que quieras. Al publicarlo se sella
import { useEffect, useRef } from 'react'
import { tuits } from '../../lib/juego/tuits.js'
import { usaJuego } from './almacen.js'
import { Carne } from './Carne.jsx'
import { TuCargo } from './TuCargo.jsx'
import { Datos } from './Datos.jsx'
import { enfoca } from './ganchos.js'
import { suPagina } from './Ir.jsx'
import { Pagina } from './Pagina.jsx'
import { baja, publica } from './publicar.js'
import { Sello } from './Sello.jsx'
import { empieza, sigue, tramite } from './tramite.js'

export function Dnia() {
  const j = usaJuego(), { yo } = j, { fase, nota } = tramite.usa(), lienzo = useRef(null)
  useEffect(() => { sigue() }, [])
  const falta = j.sinCargo && nota !== 'fuera', imagen = `dnia-${yo?.a ?? 'simcluster'}.png`

  // Contar tu cargo. Si falta el sello, después se baja a donde se pega el enlace
  async function cuenta() {
    await publica(lienzo.current, imagen, tuits.mio(j, j.puesto(yo.a)), j.abierto ? 'Vótame aquí' : 'Míralo aquí', suPagina(yo.a)); if (!yo.j) enfoca('sella')
  }
  // Publicar el carné, cuando ya está sellado
  const presume = () => publica(lienzo.current, imagen, `Qué chulo esto, ¿no? Ya tengo mi DNIA de la República del Simcluster${j.sinCargo ? '' : ` y soy ${j.puesto(yo.a).titulo}`}.`, 'Mira qué cargo te toca', '/')
  const sellado = v => { enfoca('cv-dnia'); if (nota === 'fuera') empieza(v.a) }
  return (
    <Pagina clase="dnia" aqui="/dnia">
      <section className="dos">
        <div className="carne">
          <h1>DNIA</h1>
          <Carne lienzo={lienzo} />
          <p className="botones" hidden={!fase && (!yo || (falta && !yo.j))} style={{ visibility: fase ? 'hidden' : undefined }}>
            {yo?.j > 0 && <button type="button" className="boton" onClick={presume}>Publicar en X</button>}
            <button type="button" className="boton hueco" onClick={() => baja(lienzo.current, imagen)}>Descargar</button>
          </p>
        </div>
        <div className="lateral">
          <TuCargo alPublicar={cuenta} />
          {yo && !yo.j && !fase && !falta && <div className="papel" id="sella"><Sello al={sellado} /></div>}
          {yo && !fase && <Datos key={yo.a} />}
        </div>
      </section>
    </Pagina>
  )
}
