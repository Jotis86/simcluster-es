// Cuánto falta para que cierren las urnas
import { useEffect, useState } from 'react'

export function Cuenta({ hasta }) {
  const [ahora, ponAhora] = useState(null) // en el servidor no se sabe a qué hora se va a ver
  useEffect(() => { const mira = () => ponAhora(Date.now()), t = setInterval(mira, 1000); mira(); return () => clearInterval(t) }, [])
  const s = Math.max(0, Math.floor((hasta - ahora) / 1000)), partes = [[Math.floor(s / 86400), 'días'], [Math.floor(s / 3600) % 24, 'horas'], [Math.floor(s / 60) % 60, 'min'], [s % 60, 'seg']]
  return (
    <div className="cuenta" role="timer" aria-label="Tiempo hasta que cierran las urnas">
      {partes.map(([n, que]) => <span key={que}><b>{ahora ? String(n).padStart(2, '0') : '\u00a0'}</b><small>{que}</small></span>)}
    </div>
  )
}
