// Los cargos hechos antes de abrir, con un X y un OpenAI simulados.
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { CONFIG, clave, fuera, h, pais, pide, vota } from './pega.mjs'
const { pinta, prepara } = await import('../../scripts/prepara.mjs')

process.env.X_BEARER_TOKEN = 'secreto'; process.env.OPENAI_API_KEY = 'otro'
const { error, log } = console; test.beforeEach(() => { console.error = console.log = () => {} }); test.afterEach(() => { Object.assign(console, { error, log }) })
const persona = (username, mas) => ({ id: `id${username}`, username, name: username.toUpperCase(), description: 'Hago software', location: 'Vigo', protected: false, profile_image_url: `https://pbs.twimg.com/profile_images/1/${username}_normal.jpg`, public_metrics: { followers_count: 10, following_count: 6 }, tuits: ['Otro deploy un viernes', 'He roto producción', 'Kebab'], ...mas })
const GENTE = Object.fromEntries([persona('Sergi'), persona('ana', { public_metrics: { followers_count: 900 } }), persona('beto', { tuits: ['Feliz Navidad'] }), persona('cris', { protected: true }), persona('dev_us', { description: 'I build things', location: 'Ohio' }), persona('elena', { description: 'Programo cosas en Rust y las rompo', location: '' }), persona('fede', { description: 'Me gusta el queso' }), persona('gus', { description: 'Hago webs con Rust' })].map(p => [p.username, p]))
let pedidos = [], ia = true, saldo = true
fuera['https://api.x.com/2/users/'] = u => {
  const { pathname, searchParams: q } = new URL(u), [, , , id, que] = pathname.split('/'); pedidos.push(que + (q.get('start_time') ? '+fecha' : '')); if (!saldo) return new Response('{}', { status: 402 })
  if (que === 'following') { const l = Object.values(GENTE).slice(1, 7), i = Number(q.get('pagination_token') ?? 0), n = Math.min(4, q.get('max_results')); return Response.json({ data: l.slice(i, i + n), meta: i + n < l.length ? { next_token: String(i + n) } : {} }) }
  return Response.json({ data: Object.values(GENTE).find(p => p.id === id).tuits.map(text => ({ text })) })
}
const perfil = u => { pedidos.push('perfil'); const p = Object.values(GENTE).find(p => p.username.toLowerCase() === new URL(u).pathname.split('/').pop().toLowerCase()); return Response.json(p ? { data: p } : { errors: [{}] }) }
const otras = fuera['https://api.x.com/2/users/']; fuera['https://api.x.com/2/users/'] = (u, o) => u.includes('/by/username/') ? perfil(u) : otras(u, o)
fuera['https://pbs.twimg.com/'] = () => new Response('JPG', { headers: { 'content-type': 'image/jpeg' } })
fuera['https://api.openai.com/'] = () => ia ? Response.json({ status: 'completed', output: [{ content: [{ type: 'output_text', text: JSON.stringify({ cargos: [{ puesto: 'Fiscal', destino: 'contra los Viernes', porque: 'Por desplegar un viernes', tuit: 1 }, { puesto: 'Cónsul', destino: 'en el Kebab', porque: 'Por cenar kebab', tuit: 3 }] }) }] }] }) : new Response('{}', { status: 400 })
const en = mkdtempSync(join(tmpdir(), 'prepara-')), de = f => readFileSync(join(en, f), 'utf8'), arrobas = f => de(f).split('\n').filter(l => l.startsWith('@')).map(l => l.split(' ')[0])
const haz = async (...args) => { pedidos = []; let dice = ''; await prepara(args, { en, di: s => { dice += s } }); return dice }

test('la lista dice lo que cuesta antes de gastar, y deja a la gente de la comunidad por orden', async () => {
  assert.match(await haz('lista', 'sergi'), /@Sergi sigue a 6 personas.*0,06 \$/); assert.deepEqual(pedidos, ['perfil']); assert.ok(!existsSync(join(en, '1-gente.txt')))
  assert.match(await haz('lista', 'sergi', '--gasta', '5'), /Han llegado 6 y 4 de ellas/); assert.deepEqual(pedidos, ['perfil', 'following', 'following'])
  assert.deepEqual(arrobas('1-gente.txt'), ['@ana', '@beto', '@elena', '@fede'], 'ni privadas ni de fuera; primero quien habla de tecnología y es de aquí')
  await haz('lista', 'sergi', '--gasta', '5'); assert.equal(arrobas('1-gente.txt').length, 4, 'repetir no duplica')
  await assert.rejects(haz('lista', 'nadie'), /no está/); await assert.rejects(haz('lista', 'sergi', '--gasta', 'mucho'), /Pon cuánto/); assert.equal(pinta({ bio: 'x', lugar: 'Lima', privada: false }), 0)
})
test('lee los tuits de la semana sin pasarse de lo que se le deja gastar, y no paga dos veces', async () => {
  writeFileSync(join(en, '1-gente.txt'), `${de('1-gente.txt').replace(/@fede.*\n/, '')}gus\n@fantasma\n`)
  assert.match(await haz('lee'), /Quedan 5 personas.*0,27 \$ en X/); assert.deepEqual(pedidos, [])
  assert.match(await haz('lee', '--gasta', '0,05'), /^1 persona con cargo nuevo\. X ha costado 0,02 \$.*\n.*--gasta/); assert.deepEqual(pedidos, ['tweets+fecha'])
  ia = false; assert.match(await haz('lee', '--gasta', '1'), /^0 personas.*\n.*menos de 3 tuits.*@beto\.\n.*si repites la orden.*@/); ia = true; const antes = pedidos.filter(p => p.startsWith('tweets')).length; assert.equal(antes, 3)
  assert.match(await haz('lee', '--gasta', '1'), /^2 personas con cargo nuevo\. X ha costado 0,01 \$/); assert.deepEqual(pedidos, ['perfil'], 'solo se vuelve a buscar a quien no existe'); assert.deepEqual(arrobas('2-cargos.txt').sort(), ['@ana', '@elena', '@gus'])
  assert.match(de('2-cargos.txt'), /@ana \| Fiscal contra los Viernes \| Por desplegar un viernes\n# {3}Otro deploy un viernes/)
  const c = JSON.parse(de('comunidad.json')); c.hilo = { a: 'Hilo', bio: '', lugar: '', tuits: ['uno', 'dos', 'tres'] }; writeFileSync(join(en, 'comunidad.json'), JSON.stringify(c)); writeFileSync(join(en, '1-gente.txt'), '@hilo\n@dev_us\n'); delete process.env.X_BEARER_TOKEN
  assert.match(await haz('lee', '--ya'), /^1 persona con cargo nuevo\. X ha costado 0,00 \$/, 'los tuits que ya están apuntados no necesitan X'); assert.deepEqual(pedidos, []); await assert.rejects(haz('lee', '--gasta', '1'), /X_BEARER_TOKEN/); process.env.X_BEARER_TOKEN = 'secreto'
  saldo = false; assert.match(await haz('lee', '--gasta', '1'), /no queda saldo/); saldo = true
})
test('sube lo que se deja en el fichero: se ve al escribir la arroba, sin leer X y sin salir en el país', async () => {
  const bueno = de('2-cargos.txt').replace(/@Hilo.*\n/, ''); writeFileSync(join(en, '2-cargos.txt'), `${bueno}@malo | Emperador del Mundo | Por mandar\n`); await assert.rejects(haz('sube', '--ya'), /la línea \d+ de/); assert.ok(!h.padron?.ana)
  await vota('alguien', 'gus', 'keb'); writeFileSync(join(en, '2-cargos.txt'), bueno.replace(/@elena.*\n/, '').replace('Por desplegar un viernes\n', 'Por reincidir en viernes\n')); assert.match(await haz('sube'), /Se subirían 2 personas/); assert.ok(!h.padron.ana)
  assert.match(await haz('sube', '--ya'), /^2 personas con su cargo/); assert.ok(h.fotos.ana); assert.ok(!h.padron.elena); pedidos = []
  const r = (await pide('entrar', { arroba: 'Ana', clave: clave('ana') })).o; assert.deepEqual([r.nombre, r.p, r.n, r.lectura, r.sin, r.cargos], ['ANA', '36', 0, null, '', [['Fiscal contra los Viernes', 'Por reincidir en viernes'], ['Cónsul en el Kebab', 'Por cenar kebab']]]); assert.deepEqual(pedidos, [])
  const salen = (await pais()).gente; assert.ok(!salen.some(g => g[1] === 'ana')); assert.equal(salen.find(g => g[1] === 'gus')[5], 'Fiscal contra los Viernes', 'a quien ya habían nominado se le pone el suyo y sigue en la lista')
  assert.match(await haz('sube', '--ya'), /^0 personas.*2 ya lo tenían/); assert.ok(!JSON.stringify(h).includes('He roto producción'))
  CONFIG.semillas = ['Ana']; assert.equal((await pais()).gente.find(g => g[1] === 'ana')[5], 'Fiscal contra los Viernes', 'y si es de las del principio, sale con él')
})
