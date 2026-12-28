import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { registerHooks } from 'node:module'
import { CONFIG, X, alta, caras, clave, codigo, como, corte, donde, favorito, h, hash, jura, n, pagina, pais, pedidas, pide, reparte, vota } from './pega.mjs'

test('la gente de serie está desde la primera visita, una sola vez', async () => {
  assert.deepEqual((await pais()).gente, [[1, 'Semilla', 0, 0, 0]]); assert.equal((await pais()).gente.length, 1)
})
test('sellar el DNIA: escaño propio con el tuit, con lo que se haya elegido, y nada en claro', async () => {
  assert.equal((await pide('padron', como('ana', { provincia: '28' }))).c, 401, 'sin tuit no se elige nada'); assert.ok(!h.padron.ana)
  assert.deepEqual([(await jura('ana', 'ana', undefined, 'ana', { provincia: '28', g: 'a', cual: 3 })).o].map(o => [o.n, o.p, !!o.j]), [[2, '28', true]], 'lo que no vale se ignora: el tuit ya está puesto'); assert.equal((await jura('leo', 'leo', undefined, 'leo', { provincia: '44' })).o.n, 3)
  assert.equal((await pide('padron', como('ANA', { provincia: '50' }, 'ana'))).o.p, '50'); for (const provincia of ['99', 'constructor']) assert.equal((await pide('padron', como('ana', { provincia }))).c, 400)
  assert.ok(!JSON.stringify(h).includes('***') && !JSON.stringify(n).includes('10.0.'), 'ni la clave ni la IP se guardan en claro')
  const o = await pais(); assert.deepEqual(o.gente.slice(1), [[2, 'ana', '50', 1, 0, 0, 'a'], [3, 'leo', '44', 1, 0]]); assert.ok(!JSON.stringify(o).includes(JSON.parse(h.padron.ana).k)); assert.equal(o.novedades[0][0], 'acepta')
})
test('votar: sin registro, uno por navegador y persona, y se puede cambiar', async () => {
  assert.deepEqual((await vota('n1', 'ana', 'keb')).o.votos, { keb: 1 }); assert.deepEqual((await vota('n1', 'ANA', 'keb')).o.votos, { keb: 1 }); assert.deepEqual((await vota('n1', 'ana', 'mem')).o.votos, { mem: 1 })
  assert.deepEqual((await vota('n2', 'ana', 'mem')).o.votos, { mem: 2 }); const o = await pais(); assert.deepEqual([o.votos.ana, o.votan], [{ mem: 2 }, 2]); assert.deepEqual(o.novedades[0].slice(0, 1).concat(o.novedades[0].slice(2)), ['voto', 'ana', 'mem'])
  assert.equal((await vota('ana', 'ana', 'pre')).c, 400, 'nadie se vota'); assert.equal((await vota('n1', 'ana', 'constructor')).c, 400); assert.equal((await vota('n1', 'no vale', 'keb')).c, 400)
})
test('nominar: votar a quien no estaba le da escaño, si existe', async () => {
  const r = await vota('n1', 'Nueva', 'des'); assert.deepEqual([r.o.n, r.o.a], [4, 'Nueva']); assert.equal((await vota('n1', 'fantasma', 'des')).c, 404); assert.ok(!h.padron.fantasma)
  assert.deepEqual((await pais()).novedades[0].slice(2), ['Nueva', 'des']); assert.deepEqual((await jura('nueva', 'nueva', undefined, 'nueva', { provincia: '41' })).o.n, 4, 'al sellar conserva su escaño')
})
test('límites: por conexión a la misma persona y de gente nueva', async () => {
  const una = async (k, a) => { donde.ip = 7000; return (await vota(k, a, 'keb')).c }; for (let i = 0; i < CONFIG.votos.persona; i++) assert.equal(await una(`m${i}`, 'leo'), 200); assert.equal(await una('mm', 'leo'), 429); assert.equal(await una('m1', 'leo'), 200, 'cambiar el tuyo no gasta')
  for (let i = 0; i < CONFIG.votos.nominar; i++) assert.equal(await una('m1', `g${i}`), 200); assert.equal(await una('m1', 'gg'), 429)
})
test('confirmar la arroba: el tuit tiene que ser suyo y llevar su número', async () => {
  await alta('eva'); assert.deepEqual([(await pide('padron', como('eva', { promesa: 'Pan' }))).c, (await pide('padron', como('eva', { promesa: 'Pan' }))).o.falta], [401, 'tuit'])
  assert.match((await jura('eva', 'eva', 'Acepto. DNIA 000000')).o.error, /DNIA/); assert.match((await jura('eva', 'eva', undefined, 'leo')).o.error, /es de @leo/); assert.equal((await jura('no vale')).c, 400)
  assert.match((await pide('padron', como('eva', { url: 'https://evil.com/eva/status/123456' }))).o.error, /enlace/); assert.match((await pide('padron', como('eva', { url: 'https://x.com/eva/status/99999' }))).o.error, /no enseña/); assert.ok(!JSON.parse(h.padron.eva).j)
  assert.equal((await pide('padron', como('ana', { promesa: 'mira https://malo.xyz' }))).c, 400)
  await pide('padron', como('ana', { promesa: 'Kebab gratis' })); assert.equal((await pais()).gente[1][4], 'Kebab gratis'); await pide('padron', como('ana', { promesa: '' })); assert.equal((await pais()).gente[1][4], 0)
})
test('confirmar anula el voto propio y vale desde varios navegadores', async () => {
  await vota('eva', 'eva', 'pre'); const r = await jura('eva', 'eva'); assert.ok(r.o.j); assert.ok(!(await pais()).votos.eva)
  assert.equal((await pide('padron', como('eva', { promesa: 'x' }, 'suplantador'))).c, 401); assert.match((await jura('eva', 'suplantador', `DNIA ${codigo('eva', hash(clave('eva')))}`)).o.error, /DNIA/, 'el número de otro navegador no vale')
  assert.ok((await jura('eva', 'movil')).o.j, 'desde otro sitio, con otro tuit'); for (const k of ['eva', 'movil']) assert.equal((await pide('padron', como('eva', { promesa: 'Hola' }, k))).c, 200, k)
})
test('nombres: con tres votos cambia el mapa', async () => {
  const q = (await pide('nombres', como('ana', { provincia: '44', propone: 'Teruel.exe' }))).o['44']; assert.equal(q.gana, 0)
  assert.equal((await pide('nombres', como('eva', { provincia: '44', propone: 'teruel exe' }))).c, 409); assert.equal((await pide('nombres', como('eva', { provincia: '44', propone: '<b>x</b>' }))).c, 400)
  await pide('nombres', como('eva', { provincia: '44', vota: 1 })); await pide('nombres', como('leo', { provincia: '44', vota: 1 }))
  assert.deepEqual((await pide('estado', undefined, 'GET')).o.nombres, { 44: { x: 'Teruel.exe', n: 2 } })
  await pide('nombres', como('leo', { provincia: '44', vota: 0 })); assert.deepEqual((await pide('estado', undefined, 'GET')).o.nombres, {})
})
test('irse: quien se retira no vuelve a salir y se lleva sus votos, pero no las ideas sin firmar', async () => {
  await alta('nora'); assert.equal((await pide('padron', como('nora', { retira: true }))).o.falta, 'tuit', 'a quien nominaron, con tuit'); await vota('n1', 'nora', 'keb'); await pide('ideas', { clave: clave('buzon'), idea: 'Sin firmar' })
  assert.ok((await jura('nora', 'nora', undefined, 'nora', { retira: true })).o.baja, 'un solo tuit basta'); assert.ok((await jura('zeta', 'zeta', undefined, 'zeta', { retira: true })).o.baja, 'y vale para quien aún no estaba')
  const o = await pais(); assert.ok(!JSON.stringify(o).includes('nora')); assert.ok(!Object.values(h.votos).some(v => v.includes('"nora"'))); assert.equal(Object.keys(h.ideas).length, 1); assert.equal((await vota('n9', 'nora', 'keb')).c, 409); assert.equal((await pide('padron', como('nora', { promesa: 'x' }))).c, 401)
  const e = await pide('entrar', como('nora')); assert.deepEqual([e.c, e.o.sin, e.o.cargos], [200, 'fuera', null], 'aunque escriban su arroba, no se le lee'); await jura('nora'); assert.ok((await pais()).gente.some(g => g[1] === 'nora'), 'si se arrepiente, otro tuit')
  await pide('padron', como('nueva', { retira: true })); assert.ok(!(await pais()).gente.some(g => g[1] === 'Nueva')); delete h.ideas; delete n['num:ideas']
})
test('moderación: quita a alguien y no puede volver', async () => {
  assert.equal((await pide('padron', como('ana', { quita: 'eva' }))).c, 403); assert.ok((await jura('jefa')).o.mod); await vota('n1', 'eva', 'keb'); await pide('padron', como('jefa', { quita: 'EVA' }))
  const o = await pais(); assert.ok(!o.votos.eva && !o.gente.some(g => g[1] === 'eva')); assert.equal((await vota('n2', 'eva', 'keb')).c, 409); assert.equal((await jura('eva')).c, 403)
})
test('persona: la página lleva su cargo, sin colar nada', async () => {
  const a = await pagina('ana'); assert.equal(a.titulo, '@ana va para el Ministerio de Cultura y Memes'); assert.equal(a.imagen, 'https://x.es/juego/api/foto?a=ana&o=1')
  assert.match((await pagina('nadie_aun')).titulo, /^@nadie_aun, /); assert.equal(await pagina('<b>x'), null)
  const codigo = await readFile(new URL('../../app/(juego)/juego/u/[u]/page.jsx', import.meta.url), 'utf8'); assert.match(codigo, /if \(!p\) redirect\(en\(\)\)/, 'lo que no es una arroba va a la portada'); assert.match(await readFile(new URL('../../componentes/juego/Persona.jsx', import.meta.url), 'utf8'), /<Pagina clase=\{`persona/)
  const t = await pide('tarjeta', undefined, 'GET', { p: '44' }); assert.match(t.b, /https:\/\/x\.es\/juego\/og\/44\.png/); assert.match(t.b, /url=\/juego\?p=44"/); assert.doesNotMatch((await pide('tarjeta', undefined, 'GET', { p: '<b>x' })).b, /<b>/)
})
test('cierre: se cuentan los votos uno a uno, sale poco a poco y se sabe quién nombró a quién', async () => {
  const t0 = Date.now(), cierra = m => { process.env.CIERRE = t0 + m * 6e4 }; await vota('ana', 'leo', 'pre'); for (const k of ['n1', 'n2', 'n3']) await vota(k, 'leo', 'pre'); for (let i = 0; i < 12; i++) await vota(`m${i}`, 'leo', 'pre'); for (const k of ['n1', 'n2', 'n3', 'n4']) await vota(k, 'jefa', 'pre'); await vota('n5', 'jefa', 'lin')
  assert.equal((await pide('votos', undefined, 'GET', { a: 'leo' })).c, 403, 'antes del cierre no se sabe'); h.cuentas['leo:keb'] = '99'
  cierra(-1); assert.equal((await vota('n8', 'leo', 'keb')).c, 409); n['turno:acta'] = '1'; let o = await pais(); assert.deepEqual([o.k, o.gobierno, h.acta], [0, {}, undefined], 'mientras cuenta otra visita, se espera'); delete n['turno:acta']; o = await pais(); assert.ok(o.k > 0 && o.k < 1); assert.deepEqual([o.votos, o.gobierno.pre], [{}, undefined]); assert.equal((await pide('votos', undefined, 'GET', { a: 'leo' })).c, 403)
  cierra(-6); o = await pais(); assert.deepEqual([o.k, o.gobierno.pre, o.gobierno.lin, o.gobierno.mem], [1, ['leo', 16], ['jefa', 1], ['ana', 2]]); assert.deepEqual(o.votos.leo, { pre: 16 }, 'manda el recuento, no el contador')
  assert.deepEqual((await pide('votos', undefined, 'GET', { a: 'leo' })).o.nombran, { pre: { de: ['ana'], otros: 15 } }); assert.ok(!JSON.stringify(o).includes(hash(clave('n1'))))
  await jura('leo'); await pide('padron', como('leo', { retira: true })); assert.equal((await pais()).gobierno.pre[0], 'jefa', 'si alguien se va, pasa a la siguiente persona'); delete process.env.CIERRE
})
test('reparto: nadie lleva dos cargos y la Presidencia sale la última', () => {
  const g = reparte({ pre: [['a', 5], ['b', 4]], keb: [['a', 9], ['c', 2]], mem: [['c', 3], ['d', 1]], lin: [] }); assert.deepEqual(g, { pre: ['a', 5], mem: ['c', 3] })
  assert.deepEqual([corte(g, 0), corte(g, .95), corte(g, 1)], [{}, { mem: ['c', 3] }, g]); assert.deepEqual([favorito({ keb: 1, pre: 1 }), favorito({}), favorito()], ['pre', undefined, undefined])
})
test('fecha: hora de Madrid', async () => {
  const { cierre, enMadrid, PLAZO } = await import('../../lib/juego/tiempo.js'); assert.equal(cierre(), Date.parse('2026-12-31T20:00:00+01:00')); assert.equal(enMadrid(2027, 7, 1, 20), Date.parse('2027-07-01T20:00:00+02:00')); assert.equal(PLAZO, '31 de diciembre')
})
test('cargos provisionales: siempre el mismo, sin repetidos en la lista y con sus tres formas', async () => {
  const { PROVISIONALES, PUESTOS, forma, provisional } = await import('../../lib/juego/datos.js'); assert.equal(provisional('Ana'), provisional('ana')); assert.equal(new Set(PROVISIONALES).size, PROVISIONALES.length)
  assert.ok(new Set(Array.from({ length: 400 }, (_, i) => provisional(`persona${i}`))).size > 55, 'salen casi todos')
  assert.deepEqual(['a', 'o', ''].map(g => forma('Alto/a Comisionado/a para el CI/CD', g)), ['Alta Comisionada para el CI/CD', 'Alto Comisionado para el CI/CD', 'Alto/a Comisionado/a para el CI/CD']); assert.deepEqual(['a', 'o'].map(g => forma('Presidente/a', g)), ['Presidenta', 'Presidente']); assert.deepEqual(['a', 'o'].map(g => forma('Inspector/a General', g)), ['Inspectora General', 'Inspector General']); assert.equal(forma('Cónsul en Figma', 'a'), 'Cónsul en Figma')
  for (const t of [...PROVISIONALES, ...PUESTOS]) for (const g of ['a', 'o']) assert.ok(!/\/a\b/.test(forma(t, g)), t)
})
test('ideas: escribe cualquiera, solo lee la moderación y sin arroba no queda rastro', async () => {
  const manda = o => pide('ideas', { clave: clave('buzon'), ...o }); assert.equal((await manda({ idea: '  \n ' })).c, 400); assert.equal((await manda({ idea: 'a'.repeat(1001) })).c, 400); assert.equal((await manda({ idea: 'Hola', de: 'no vale' })).c, 400)
  assert.deepEqual((await manda({ idea: ' Un modo\r\nsiesta.\u0007 ', signo: '-' })).o, { id: 1 }); assert.deepEqual(Object.keys(JSON.parse(h.ideas[1])).sort(), ['id', 's', 't', 'x'])
  await jura('ida'); await pide('ideas', { clave: clave('ida'), idea: 'La mía', de: 'ida' }); await manda({ idea: 'Suplanto', de: '@ida', signo: 'x' })
  if (!JSON.parse(h.padron.jefa ?? '{}').j) await jura('jefa')
  assert.equal((await pide('ideas', como('ida', { lee: true }))).c, 403); assert.equal((await pide('ideas', { clave: clave('buzon'), lee: true })).c, 401)
  const l = (await pide('ideas', como('jefa', { lee: true }))).o.ideas; assert.deepEqual(l.map(i => [i.x, i.s, i.a, i.ok]), [['Suplanto', '+', 'ida', false], ['La mía', '+', 'ida', true], ['Un modo\nsiesta.', '-', undefined, false]]); assert.ok(l.every(i => !('n' in i)))
  assert.equal((await pide('ideas', como('jefa', { borra: 1 }))).o.ideas.length, 2); await pide('padron', como('ida', { retira: true })); assert.deepEqual(Object.values(h.ideas).map(i => JSON.parse(i).x), ['Suplanto'], 'al irse se lleva las suyas')
})
test('fotos: se piden una vez, se guardan y se van con su dueño', async () => {
  const ve = a => pide('foto', undefined, 'GET', { a })
  assert.equal((await ve('no vale')).c, 400); const r = await ve('@Fiona'); assert.deepEqual([r.c, r.b, r.cab['content-type']], [200, 'JPG', 'image/jpeg']); await ve('fiona'); assert.deepEqual(pedidas, [['fiona', undefined]], 'una sola vez')
  caras.nadie = 404; caras.lleno = 429; for (const [a, c] of [['nadie', 404], ['lleno', 503]]) for (let i = 0; i < 2; i++) assert.equal((await ve(a)).c, c); assert.equal(pedidas.length, 3, 'ni al fallar se insiste'); assert.ok(!h.fotos.lleno)
  await jura('fiona'); await pide('padron', como('fiona', { retira: true })); assert.ok(!h.fotos.fiona)
  process.env.UNAVATAR_KEY = 'llave'; await ve('gema'); delete process.env.UNAVATAR_KEY; assert.deepEqual(pedidas.at(-1), ['gema', 'llave']); assert.ok(!JSON.stringify(h.fotos).includes('llave')); await jura('gema'); await pide('padron', como('gema', { retira: true })); assert.ok(!h.fotos.gema)
  n['ip:fotos'] = CONFIG.fotos.tope; assert.equal((await ve('tarde')).c, 503); assert.equal(pedidas.length, 4, 'con el cupo del día gastado no se pide')
})
test('límite por conexión', async () => { let r; for (let i = 0; i < 61; i++) { donde.ip = 9000; r = await pide('padron', como(`v${i}`, { promesa: 'x' })) } assert.equal(r.c, 429) })
test('en producción el juego está cerrado hasta que se abra', async () => {
  registerHooks({ resolve: (que, donde, sigue) => sigue(que === 'next/server' ? 'next/server.js' : que, donde) }) // Next.js lo encuentra sin la extensión y node no
  const { proxy, config } = await import('../../proxy.js'), antes = { ...process.env }, da = async entorno => { Object.assign(process.env, { NODE_ENV: 'production', ...entorno }); if (!entorno.JUEGO) delete process.env.JUEGO; const r = await proxy(new Request('https://x.es/juego')); return [r.status, r.headers.get('x-middleware-next')] }
  assert.deepEqual(await da({}), [404, null]); assert.deepEqual(await da({ JUEGO: 'cerrado' }), [404, null]); assert.deepEqual(await da({ JUEGO: 'abierto' }), [200, '1']); assert.deepEqual(await da({ NODE_ENV: 'development' }), [200, '1'])
  assert.deepEqual(config.matcher, ['/juego', '/juego/:path*'], 'con sus funciones y sus imágenes, que cuelgan de ahí'); process.env = antes
})
