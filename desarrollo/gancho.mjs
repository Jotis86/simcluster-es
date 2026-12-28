// Para las pruebas, que no pasan por Next.js: cambia el almacén de Vercel por el de pega. Hay que importarlo antes que nada de lib/ o app/
import { registerHooks } from 'node:module'

const ALMACEN = new URL('./almacen.mjs', import.meta.url).href
registerHooks({ resolve: (que, desde, sigue) => que === '@vercel/blob' ? { url: ALMACEN, shortCircuit: true } : sigue(que, desde) })
