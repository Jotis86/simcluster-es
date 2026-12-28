import { mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { LAMINAS } from '../../../../../lib/juego/laminas.js'

// Solo en local: escribe en el repositorio una de las imágenes de lib/juego/laminas.js. Solo hace caso a esta misma web, no a otra que tengas abierta
export async function POST(pet) {
  const fichero = new URL(pet.url).searchParams.get('f')
  if (process.env.NODE_ENV !== 'development' || pet.headers.get('sec-fetch-site') !== 'same-origin' || !Object.hasOwn(LAMINAS, fichero)) return new Response('404 Teruel', { status: 404 })
  await mkdir(dirname(fichero), { recursive: true }); await writeFile(fichero, Buffer.from(await pet.arrayBuffer()))
  return Response.json({ ok: true })
}
