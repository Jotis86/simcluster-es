// Un dato que comparten varios componentes. usa() lo lee desde un componente, que se repinta cuando cambia. En el servidor, y mientras React se engancha a la página, vale lo inicial
import { useSyncExternalStore } from 'react'

export function cajon(inicial) {
  let valor = inicial; const oyentes = new Set(), oye = f => { oyentes.add(f); return () => oyentes.delete(f) }
  return {
    lee: () => valor,
    pon: nuevo => { valor = nuevo; oyentes.forEach(f => f()) },
    // elige: qué parte interesa. El componente solo se repinta si cambia esa parte
    usa: (elige = v => v) => useSyncExternalStore(oye, () => elige(valor), () => elige(inicial)),
  }
}
