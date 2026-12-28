// De la arroba al cargo, con un X y un OpenAI simulados.
import test from 'node:test'
import assert from 'node:assert/strict'
import { CONFIG, X, alta, clave, como, donde, fuera, h, jura, n, pagina, pais, pide, vota } from './pega.mjs'
const { PROVISIONALES, forma } = await import('../../lib/juego/datos.js'), { provinciaDe } = await import('../../lib/juego/x.js'), { porTemas, repasa } = await import('../../lib/juego/cargo.js')

process.env.X_BEARER_TOKEN = 'secreto'; delete process.env.OPENAI_API_KEY
const { error, log } = console; test.beforeEach(() => { console.error = console.log = () => {} }); test.afterEach(() => { Object.assign(console, { error, log }) })
const GENTE = {}, vistos = [], persona = (a, mas) => { GENTE[a] = { id: String(Object.keys(GENTE).length + 1), username: a, name: `Nombre de ${a}`, description: 'Hago webs', location: 'Vigo, Galicia', protected: false, profile_image_url: `https://pbs.twimg.com/profile_images/1/${a}_normal.jpg`, tuits: ['Otro deploy un viernes', 'He roto producción', 'Buenos días'], ...mas } }
let cara = null
fuera['https://api.x.com/2/users/by/username/'] = (u, o) => { assert.equal(o.headers.authorization, 'Bearer secreto'); const p = GENTE[new URL(u).pathname.split('/').pop().toLowerCase()]; if (!p) return Response.json({ errors: [{ title: 'Not Found Error' }] }); if (p.roto) return Response.json({ type: p.tipo && `https://api.x.com/2/problems/${p.tipo}` }, { status: p.roto === true ? 503 : p.roto }); const { tuits, mas, ...d } = p; return Response.json({ data: d }) }
fuera['https://api.x.com/2/users/'] = u => { const { pathname, search } = new URL(u), p = Object.values(GENTE).find(g => g.id === pathname.split('/')[3]); vistos.push([p.username, search]); const l = search.includes('pagination_token') ? p.mas : p.tuits; return p.tuits ? Response.json({ data: l.map((text, i) => ({ id: String(i), text })), meta: l === p.tuits && p.mas ? { next_token: 'mas' } : {} }) : new Response('{}', { status: 429 }) }
fuera['https://pbs.twimg.com/'] = u => { cara = u; return new Response('JPG', { headers: { 'content-type': 'image/jpeg' } }) }

const mira = (a, k = a) => pide('entrar', { arroba: a, clave: clave(k) }), lee = (a, lectura, k = a) => pide('entrar', { arroba: a, clave: clave(k), lectura })
const pega = (a, enlaces, k = a) => pide('entrar', { arroba: a, clave: clave(k), enlaces }); let num = 700000; const tuitDe = (a, texto) => { const id = String(++num); X[id] = [a, texto, `Nombre de ${a}`]; return `https://x.com/${a}/status/${id}?s=20` }
const gente = async a => (await pais()).gente.find(g => g[1] === a)

test('con la arroba hay DNIA: nombre, provincia, foto y tuits, sin escaño y sin guardar los tuits', async () => {
  persona('eva'); const r = (await mira('@Eva')).o
  assert.deepEqual([r.a, r.nombre, r.p, r.j, r.n, r.cargos, r.sin], ['eva', 'Nombre de eva', '36', 0, 0, null, '']); assert.equal(r.lectura.tuits.length, 3)
  assert.equal(cara, 'https://pbs.twimg.com/profile_images/1/eva_400x400.jpg'); assert.equal(JSON.parse(h.fotos.eva).m, 'image/jpeg'); assert.match(vistos.at(-1)[1], /max_results=10&exclude=retweets$/)
  await lee('eva', r.lectura); assert.ok(!JSON.stringify(h).includes('deploy') && !JSON.stringify(h).includes('secreto')); assert.equal(await gente('eva'), undefined, 'mirar no te mete en el país'); assert.ok(!JSON.stringify((await pais()).novedades).includes('eva'))
  assert.equal((await mira('nadie')).c, 404); assert.ok(!h.padron.nadie); for (const a of ['', 'no vale', 'x'.repeat(16)]) assert.equal((await mira(a, 'z')).c, 400)
})
test('el cargo sale de los tuits, se ve en su página y al publicarlo se entra con el que se elija', async () => {
  persona('leo', { tuits: ['Otro deploy un viernes', 'Kebab', 'deploy', 'He quedado con mi agente'] }); const { lectura } = (await mira('leo')).o, r = (await lee('leo', lectura)).o
  assert.deepEqual(r.cargos[0], ['Director/a General de Despliegues en Viernes', 'Por hablar de despliegues en 2 de 4 tuits']); assert.equal(r.de[0], 1); assert.equal(r.cargos.length, 3)
  const suya = () => pagina('leo'); assert.match((await suya()).titulo, /^@leo, Director\/a General de Despliegues/); assert.match((await suya()).cargo, /^Director/); assert.ok((await suya()).porque)
  const antes = vistos.length, otra = (await mira('leo', 'movil')).o; assert.deepEqual([vistos.length, otra.lectura, otra.nombre, otra.cargos.length], [antes, null, 'Nombre de leo', 3], 'se lee una vez por persona')
  for (const mas of [{ cual: 1 }, { g: 'a' }, { provincia: '28' }, { promesa: 'x' }, { retira: true }]) assert.equal((await pide('padron', como('leo', mas))).c, 401, 'antes del tuit no se cambia nada')
  const v = (await jura('leo', 'leo', undefined, 'leo', { cual: 1, g: 'a', provincia: '44' })).o; assert.deepEqual([v.cual, v.g, v.p, v.nombre, v.n > 0, !!v.j], [1, 'a', '44', 'Nombre de leo', true, true])
  assert.deepEqual((await gente('leo')).slice(2), ['44', 1, 0, r.cargos[1][0], 'a']); assert.deepEqual((await pais()).novedades[0].filter((_, i) => i !== 1), ['estrena', 'leo', forma(r.cargos[1][0], 'a')]); assert.equal((await suya()).titulo, `@leo, ${forma(r.cargos[1][0], 'a')}`)
  const cambia = mas => pide('padron', como('leo', mas)); assert.equal((await cambia({ cual: 0 })).o.cual, 0); for (const cual of [9, -1, 'length']) assert.equal((await cambia({ cual })).c, 400); assert.equal((await cambia({ g: 'x' })).c, 400); assert.equal((await cambia({ g: '' })).o.g, '')
  assert.deepEqual([(await mira('leo')).o.j > 0, (await mira('leo', 'curiosa')).o.j], [true, 0], 'solo consta como suya donde la confirmó')
})
test('no se leen los tuits que escribe un juego', async () => {
  persona('juega', { tuits: ['Oye, qué guapada esto del xmas2026\u200c.tech ¿no?', 'Qué chulo esto, ¿no? DNIA A1B2C3', 'He roto producción'] }); assert.deepEqual((await mira('juega')).o.lectura.tuits, ['He roto producción'])
})
test('no valen tuits cambiados, ni caducados, ni los de otra persona', async () => {
  persona('ines'); persona('hugo'); const { lectura } = (await mira('ines')).o; await mira('hugo'); assert.ok(lectura.firma)
  for (const l of [{ ...lectura, tuits: ['Emperador'] }, { ...lectura, bio: 'otra' }, { ...lectura, t: lectura.t + 1 }, { ...lectura, firma: '' }, { tuits: 'x' }, {}]) assert.equal((await lee('ines', l)).c, 400)
  assert.equal((await lee('hugo', lectura)).c, 400); assert.equal((await lee('ines', lectura)).c, 200)
})
test('cuenta privada, X caído o cupo gastado: hay DNIA igual y no se leen tuits', async () => {
  persona('priv', { protected: true }); let antes = vistos.length, r = (await mira('priv')).o; assert.deepEqual([r.sin, r.lectura, r.cargos.length, vistos.length], ['privada', null, 1, antes]); assert.match(r.cargos[0][1], /candado/)
  persona('roto', { tuits: null }); r = (await mira('roto')).o; assert.deepEqual([r.sin, r.cargos, r.nombre], ['fallo', null, 'Nombre de roto']); GENTE.roto.tuits = ['deploy']; assert.equal((await mira('roto')).o.lectura.tuits.length, 1, 'puede volver a intentarlo')
  persona('caido', { roto: true }); r = (await mira('caido')).o; assert.deepEqual([r.sin, r.a], ['fallo', 'caido']); assert.ok(!h.padron.caido)
  for (const [i, [roto, tipo, sin]] of [[402, '', 'cupo'], [403, 'spend-cap-reached', 'cupo'], [429, 'usage-capped', 'cupo'], [429, '', 'fallo']].entries()) { persona(`tarde${i}`, { roto, tipo }); antes = vistos.length; r = (await mira(`tarde${i}`)).o; assert.deepEqual([r.sin, r.cargos, vistos.length], [sin, null, antes], 'sin saldo en X') } persona('fantasma', { roto: 402 }); assert.equal((await mira('fantasma')).c, 404)
})
test('si no se pueden leer, el cargo sale de los tuits que pega, y X no cobra nada', async () => {
  persona('ada', { roto: 402 }); assert.equal((await mira('ada')).o.sin, 'cupo'); const antes = vistos.length
  const uno = tuitDe('Ada', 'He roto producción con otro deploy'), dos = tuitDe('Ada', 'Kebab a las tres'), foto = tuitDe('Ada', '<a href="https://t.co/x">pic.twitter.com/x</a>'), ajeno = tuitDe('otra', 'deploy')
  const no = async (enlaces, dice) => { const r = await pega('ada', enlaces); assert.equal(r.c, 400); assert.match(r.o.error, dice) }
  await no([], /Pega el enlace/); await no(['', ' '], /Pega el enlace/); await no('x', /Pega el enlace/); await no(['hola'], /^Pega el enlace/); await no([null, 'https://malo.xyz/a/status/123456'], /^Pega/); await no([ajeno], /^Ese tuit es de @otra, no de @ada/); await no([uno, '', ajeno], /^Enlace 3\. Ese tuit es de @otra/); await no([uno, 'https://x.com/ada/status/99999999'], /^Enlace 2\. X no enseña/); await no([foto], /no hay texto/)
  const r = (await pega('ada', [uno, uno, dos, tuitDe('Ada', 'de más')])).o; assert.deepEqual([r.a, r.nombre, r.cargos, r.sin, r.lectura.tuits], ['Ada', 'Nombre de Ada', null, '', ['He roto producción con otro deploy', 'Kebab a las tres']], 'sin repetir, y tres enlaces como mucho')
  const v = (await lee('ada', r.lectura)).o; assert.match(v.cargos[0][0], /Despliegues|Kebab/); assert.equal(v.de.length, 2); assert.equal(vistos.length, antes); assert.equal(await gente('Ada'), undefined, 'pegar enlaces no da escaño'); assert.ok(!JSON.stringify(h).includes('He roto producción'))
  assert.equal((await pega('ada', [dos])).o.lectura, null, 'quien ya tiene cargo no repite'); assert.ok((await jura('Ada', 'ada')).o.n)
})
test('si votan a alguien mientras X contesta, no pierde el escaño', async () => {
  const lento = fuera['https://api.x.com/2/users/'], url = 'https://api.x.com/2/users/'; persona('rita'); fuera[url] = async (...q) => { fuera[url] = lento; await vota('n9', 'rita', 'keb'); return lento(...q) }
  const r = (await mira('rita')).o; assert.ok(r.n > 0); assert.ok(await gente('rita')); assert.ok((await lee('rita', r.lectura)).o.n === r.n)
})
test('si casi todo son retuits se pide otra página, sin pasar de los tuits previstos', async () => {
  const pag = i => Array.from({ length: i }, (_, j) => `deploy ${i}-${j}`); persona('reta', { tuits: pag(3), mas: pag(7) }); assert.equal((await mira('reta')).o.lectura.tuits.length, 10); assert.match(vistos.at(-1)[1], /max_results=7&exclude=retweets&pagination_token=mas/)
  persona('rute', { tuits: pag(6), mas: pag(4) }); const antes = vistos.length; assert.equal((await mira('rute')).o.lectura.tuits.length, 6); assert.equal(vistos.length, antes + 1)
})
test('una arroba no se puede leer sin parar, ni muchas desde la misma conexión', async () => {
  persona('pesada'); const sin = []; for (let i = 0; i < 4; i++) sin.push((await mira('pesada')).o.sin); assert.deepEqual(sin, ['', '', '', 'cupo'])
  for (let i = 0; i <= CONFIG.lectura.conexion; i++) { persona(`c${i}`); donde.ip = 6000; sin[i] = (await mira(`c${i}`)).o.sin } assert.deepEqual([sin[CONFIG.lectura.conexion - 1], sin[CONFIG.lectura.conexion]], ['', 'cupo']); donde.ip = 6100
})
test('a quien solo ha mirado le pueden votar, y entra con el cargo de sus tuits', async () => {
  persona('sara'); await lee('sara', (await mira('sara')).o.lectura); assert.equal((await vota('n1', 'sara', 'keb')).o.a, 'sara'); const g = await gente('sara'); assert.deepEqual([g[2], g[3], g[5]], [0, 0, 'Director/a General de Despliegues en Viernes'], 'sin sellar no sale en el mapa'); assert.equal((await pais()).novedades[0][0], 'nomina')
  await alta('bea'); persona('bea'); await lee('bea', (await mira('bea')).o.lectura); assert.match((await gente('bea'))[5], /Despliegues/, 'y a quien ya habían nominado también')
  await vota('yomismo', 'yomismo', 'pre'); persona('yomismo'); await mira('yomismo'); await jura('yomismo'); assert.ok(!(await pais()).votos.yomismo, 'su propio voto no cuenta')
})
test('quien quitó la moderación no entra, y retirarse no gasta lecturas', async () => {
  persona('malo'); await mira('malo'); await jura('jefa'); assert.equal((await pide('padron', como('jefa', { quita: 'malo' }))).c, 200); assert.equal((await mira('malo')).c, 403); assert.equal((await jura('malo')).c, 403)
  persona('harta'); const antes = vistos.length, r = (await pide('entrar', como('harta', { leer: false }))).o; assert.match(r.codigo, /^[0-9A-F]{6}$/); assert.deepEqual([vistos.length, h.padron.harta], [antes, undefined]); await jura('harta', 'harta', undefined, 'harta', { retira: true })
  assert.equal((await mira('harta')).o.sin, 'fuera'); assert.equal(vistos.length, antes); assert.equal((await vota('n1', 'harta', 'keb')).c, 409)
})
test('el modelo recibe los tuits como datos, y lo que contesta se revisa', async () => {
  process.env.OPENAI_API_KEY = 'prueba'; let pedido, cab, veces = 0, contesta; fuera['https://api.openai.com/v1/responses'] = (u, o) => { veces++; cab = o.headers; pedido = JSON.parse(o.body); return contesta() }
  const mensaje = (content, mas) => () => Response.json({ id: 'r', object: 'response', status: 'completed', error: null, incomplete_details: null, output: [{ type: 'reasoning', summary: [] }, { type: 'message', role: 'assistant', content: [content] }], usage: { input_tokens: 1, output_tokens: 1 }, ...mas }), dice = (cargos, mas) => mensaje({ type: 'output_text', text: JSON.stringify({ cargos }) }, mas), falla = status => () => Response.json({ error: { code: 'no' } }, { status })
  const uno = { puesto: 'Inspector/a General', destino: 'de Grises Idénticos', porque: 'Por elegir entre dos grises iguales.', tuit: 2 }
  contesta = dice([uno, { ...uno, destino: 'de @alguien' }, { ...uno, puesto: 'Ministro/a' }, { ...uno, destino: 'Grises' }, { ...uno, destino: 'de ' + 'x'.repeat(99) }, { ...uno, porque: 'https://malo.xyz' }, { ...uno, puesto: 'Cónsul', destino: 'en Figma', tuit: 77 }])
  persona('nora'); let r = (await lee('nora', (await mira('nora')).o.lectura)).o
  assert.deepEqual([r.cargos, r.de], [[['Inspector/a General de Grises Idénticos', 'Por elegir entre dos grises iguales'], ['Cónsul en Figma', 'Por elegir entre dos grises iguales']], [2, 0]])
  assert.equal(cab.authorization, 'Bearer prueba'); assert.deepEqual([pedido.model, pedido.reasoning.effort, pedido.store, pedido.text.format.type, pedido.text.format.strict], [CONFIG.lectura.modelo, CONFIG.lectura.esfuerzo, false, 'json_schema', true])
  const { puestos_libres: libres, ...resto } = JSON.parse(pedido.input); assert.equal(new Set(libres).size, 6); assert.deepEqual(resto, { biografia: 'Hago webs', tuits: GENTE.nora.tuits.map((texto, i) => ({ numero: i + 1, texto })) }); assert.ok(!JSON.stringify(pedido).includes('nora'), 'no hace falta decirle quién es')
  let k = 0; const prueba = async c => { const a = `cae${k++}`; contesta = c; veces = 0; persona(a); return (await lee(a, (await mira(a)).o.lectura)).o.cargos[0][0] }
  for (const c of [mensaje({ type: 'refusal', refusal: 'No.' }), dice([]), dice([uno], { status: 'incomplete', incomplete_details: { reason: 'max_output_tokens' } }), mensaje({ type: 'output_text', text: '{"car' }), falla(400), falla(401), () => { throw new Error('sin red') }]) { assert.match(await prueba(c), /Despliegues/, 'si no contesta, por temas'); assert.equal(veces, 1) }
  assert.match(await prueba(() => veces === 1 ? falla(429)() : dice([uno])()), /Grises/, 'un fallo pasajero se reintenta'); assert.equal(veces, 2)
  delete process.env.OPENAI_API_KEY
})
test('sin nada que leer va por sorteo, y siempre el mismo', () => { const a = porTemas('pepe', ['hola']); assert.deepEqual(a, porTemas('pepe', [])); assert.equal(a.length, 1); assert.ok(PROVISIONALES.includes(a[0][0])); assert.deepEqual(repasa(undefined, 3), []) })
test('de la ubicación de X a la provincia', () => {
  for (const [lugar, p] of [['Madrid, Spain', '28'], ['Vigo', '36'], ['BCN', '08'], ['A Coruña, Galicia', '15'], ['València', '46'], ['Donostia / San Sebastián', '20'], ['Gijón, Asturias', '33'], ['Palma de Mallorca', '07'], ['Las Palmas de Gran Canaria', '35'], ['Alcalá de Henares', '28'], ['Logroño', '26'], ['Teruel existe', '44'], ['Bilbao ➡️ Madrid', '48'], ['Elche', '03'],
    ['León, México', 0], ['Córdoba, Argentina', 0], ['Santiago de Chile', 0], ['España', 0], ['Localhost', 0], ['', 0], ['Remoto', 0], ['Corujas', 0], ['Oviedo', '33']]) assert.equal(provinciaDe(lugar), p, lugar)
})
test('sin clave de X hay DNIA, el cargo sale de los enlaces y se sella igual', async () => {
  delete process.env.X_BEARER_TOKEN; const antes = vistos.length, r = (await mira('zoe')).o; assert.deepEqual([r.a, r.sin, r.cargos, vistos.length], ['zoe', 'clave', null, antes]); assert.equal((await pais()).lee, false); assert.equal((await mira('fantasma')).c, 404); assert.match((await lee('zoe', (await pega('zoe', [tuitDe('zoe', 'Otro kebab')])).o.lectura)).o.cargos[0][0], /Kebab/); assert.ok((await jura('zoe', 'zoe', undefined, 'zoe', { provincia: '28' })).o.n)
})
