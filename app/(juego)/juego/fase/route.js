// Solo en local: salta al cierre o al Gobierno, o deja X sin saldo. Lo hace desarrollo/juego.mjs
export async function GET(pet) {
  if (process.env.NODE_ENV !== 'development' || !globalThis.saltaDeFase) return new Response('404 Teruel', { status: 404 })
  await globalThis.saltaDeFase(new URL(pet.url).searchParams.get('f')); return Response.json({ ok: true })
}
