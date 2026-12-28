// La página de espera, contra un almacén en memoria y con X y OpenAI de pega: sin claves y sin red
import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import '../desarrollo/gancho.mjs'
import { pega } from '../desarrollo/pega.mjs'
import * as almacen from '../desarrollo/almacen.mjs'

const LISTA = '../lib/espera/lista.js', L = await import(LISTA), lista = await import('../app/api/lista/route.js'), mapa = await import('../app/api/mapa/route.js')
const foto = await import('../app/(espera)/u/[u]/foto/route.js'), tarjeta = await import('../app/(espera)/u/[u]/dnia.png/route.js'), { cabezaDe } = await import('../lib/espera/cabeza.js')
const { numeroDnia } = await import('../lib/espera/dnia.js'), WEB = 'https://ejemplo.test'
console.log = () => {}; console.error = () => {} // las funciones apuntan lo que gastan y lo que falla

// X: los tuits que se van escribiendo. El modelo da un cargo por cada cosa que haya detrás de «dice»
let tuits, id, visita = 0
const tuit = (a, t) => { tuits.set(String(++id), [a, t]); return `https://x.com/${a}/status/${id}?s=20` }
beforeEach(() => {
  almacen.vacia(); tuits = new Map(); id = 800_000; Object.assign(pega, { sinRed: false, perfiles: {}, veces: { busca: 0, cargo: 0, x: 0 } })
  pega.tuit = n => tuits.get(n)
  pega.suyos = a => [...tuits].filter(([, t]) => t[0].toLowerCase() === a.toLowerCase()).map(([n, t]) => `https://x.com/${t[0]}/status/${n}`)
  pega.cargos = ({ tuits: [{ texto }] }) => texto.includes('FALLA') ? null : texto.split(' dice ')[1].split(', ').map((q, i) => ({ puesto: ['Director/a General', 'Inspector/a General', 'Notario/a'][i], destino: `de ${q}`, porque: `Por decir ${q}`, tuit: 1 }))
})

// Un navegador: guarda su cookie, y si no se dice otra cosa, cada uno llega desde una conexión distinta
function navegador(ip = `10.0.0.${++visita}`) {
  let galleta = ''
  const pide = async (metodo, datos, mas = {}) => {
    const r = await lista[metodo](new Request(`${WEB}/api/lista`, { method: metodo, headers: { host: 'ejemplo.test', ...(metodo !== 'GET' && { origin: WEB }), cookie: `otra=1; ${galleta}`, 'x-real-ip': ip, ...mas }, ...(datos !== undefined && { body: typeof datos === 'string' ? datos : JSON.stringify(datos) }) }))
    const puesta = r.headers.get('set-cookie'); pide.puesta = puesta; if (puesta) galleta = /Max-Age=0/.test(puesta) ? '' : puesta.split(';')[0]
    return { c: r.status, ...await r.json() }
  }
  return Object.assign(pide, { galleta: () => galleta, pon: v => { galleta = v } })
}
const elDeX = r => `Mi cargo es uno. Saca tu DNIA: ${WEB}${r.ver}${r.marca} cc @quien_sea` // el tuit que abre «Contarlo en X»
const enMapa = async () => (await L.enMapa()).map(g => g.a).join()
const apuntada = async (arroba, mas = {}) => { const n = navegador(), r = await n('POST', { arroba, provincia: '28', ...mas }); return [n, r] }

test('las arrobas, el número y la letra', () => {
  for (const v of ['@Ana_1', 'https://x.com/Ana_1?s=20', 'x.com/Ana_1/status/1', ' Ana_1 ']) assert.equal(L.arroba(v), 'Ana_1')
  for (const v of ['', '@', 'a b', 'ana@b', 'dieciseis_letras', 'ñu', '<b>', null]) assert.equal(L.arroba(v), null)
  assert.deepEqual([1, 17, 23, 12345678].map(numeroDnia), ['000000001R', '000000017V', '000000023T', '012345678Z'])
})

test('apuntarse, repetir y quitarse', async () => {
  const [A, a] = await apuntada('@Ana_1'); assert.deepEqual([a.c, a.n, a.ya, a.clave], [200, 1, false, undefined])
  const b = await navegador()('POST', { arroba: 'ana_1' }); assert.deepEqual([b.n, b.ya, b.a], [1, true, 'Ana_1'], 'se queda el número y no es suya')
  assert.equal((await navegador()('POST', { arroba: 'x1' }, { origin: 'http://malo' })).c, 403); assert.equal((await navegador()('POST', { arroba: 'a b' })).c, 400); assert.equal((await navegador()('POST', 'zzz')).c, 400)
  assert.equal((await navegador()('DELETE', { arroba: 'ana_1' })).quitada, false, 'solo se quita ella'); assert.equal((await A('DELETE', { arroba: 'ana_1' })).quitada, true)
  assert.equal((await apuntada('berto'))[1].n, 2, 'los números no se repiten')
})

test('muchas altas a la vez desde dos servidores: ninguna se pierde ni repite número', async () => {
  const otro = await import(`${LISTA}?otro`); await Promise.all(Array.from({ length: 40 }, async (_, i) => { await new Promise(r => setTimeout(r, Math.random() * 60)); await (i % 2 ? L : otro).apunta(`p${i}`, `9.9.9.${i}`) }))
  const g = await L.todas(); assert.equal(g.length, 40); assert.equal(new Set(g.map(x => x.n)).size, 40)
})

test('20 altas al día por conexión, y la IP no se guarda', async () => {
  const c = []; for (let i = 0; i < 21; i++) c.push((await navegador('203.0.113.7')('POST', { arroba: `tope${i}` })).c)
  assert.deepEqual(c, [...Array(20).fill(200), 429]); assert.ok(!almacen.lee('lista.json').includes('203.0.113.7'))
})

test('la provincia: se pide a quien le falta y solo la cambia su dueña', async () => {
  assert.ok(['01', '28', '52', '00'].every(L.provincia)); for (const v of ['', '53', 28, 'Madrid', null, {}, ['28'], 'toString', '__proto__']) assert.equal(L.provincia(v), null)
  assert.equal((await navegador()('POST', { arroba: 'uno', provincia: '<b>' })).error, 'provincia'); assert.equal((await L.todas()).length, 0)
  const [N, n] = await apuntada('per', { provincia: undefined }); assert.deepEqual([n.sitio, n.p], [true, undefined])
  await L.situa('per', null, '29', 'px'); let r = await N('GET'); assert.deepEqual([r.p, r.sitio], ['29', true], 'la de su perfil de X sale, pero se le sigue pidiendo'); assert.notEqual(r.ver, n.ver, 'cambia la tarjeta de X')
  assert.equal((await N('PUT', { arroba: 'per', provincia: '99' })).error, 'provincia'); r = await N('PUT', { arroba: 'per', provincia: '42' }); assert.deepEqual([r.p, r.sitio], ['42', false])
  assert.equal((await navegador()('PUT', { arroba: 'per', provincia: '01' })).c, 403)
})

test('el mapa: sale todo el mundo menos quien se quita, y no enseña nada privado', async () => {
  const [A] = await apuntada('Ana'); await apuntada('berto', { provincia: undefined }); assert.equal(await enMapa(), 'Ana,berto')
  assert.equal((await navegador()('PUT', { arroba: 'ana', mapa: false })).c, 403); await A('PUT', { arroba: 'ana', mapa: false }); assert.equal(await enMapa(), 'berto'); await A('PUT', { arroba: 'ana', mapa: true }); assert.equal(await enMapa(), 'Ana,berto')
  const { gente } = await (await mapa.GET()).json(); assert.deepEqual(new Set(gente.flatMap(Object.keys)), new Set(['a', 'p', 'ver'])); assert.ok(!almacen.lee('lista.json').includes(A.galleta().split('.')[1]), 'las claves se guardan resumidas')
})

test('el sello: solo con un tuit suyo, escrito desde ese navegador', async () => {
  const [A, a] = await apuntada('Ana'), sella = (e, n = A) => n('PUT', { arroba: 'ana', sella: e }), no = async (e, dice, n) => { const r = await sella(e, n); assert.equal(r.c, 400); assert.match(r.dice, dice) }
  await no(tuit('Otra', elDeX(a)), /es de @Otra, no de @Ana/); await no(tuit('Ana', 'hola'), /falta el enlace/); await no(tuit('Ana', `${WEB}/u/Ana-00000000?v=${a.ver.slice(-4)}${a.marca}`), /falta el enlace/); await no(tuit('Ana', `${WEB}${a.ver}deadbeef`), /no lo escribiste desde este navegador/)
  await no('hola', /^Pega el enlace/); await no('https://x.com/a/status/99999', /X no enseña/); for (const v of [null, 5, {}, []]) assert.equal((await sella(v)).c, 400)
  pega.sinRed = true; await no(tuit('Ana', elDeX(a)), /X no responde/); pega.sinRed = false
  assert.equal((await sella(tuit('Ana', elDeX(a)), navegador())).c, 403)
  const r = await sella(tuit('ana', elDeX(a))); assert.deepEqual([r.c, r.j, r.ya, r.marca], [200, true, false, '']); assert.notEqual(r.ver, a.ver); assert.equal((await sella(tuit('Ana', elDeX(a)))).j, true, 'dos veces no pasa nada')
})

test('si alguien apunta a otra persona, la pierde cuando esa persona sella', async () => {
  const [I, i] = await apuntada('vic', { provincia: '08' }), V = navegador(), v = await V('POST', { arroba: 'VIC', provincia: '30' }); assert.deepEqual([v.ya, v.p, v.a], [true, '08', 'vic']); assert.notEqual(v.marca, i.marca)
  const suyo = tuit('vic', elDeX(v)), con = e => ({ arroba: 'vic', sella: e }); assert.match((await I('PUT', con(suyo))).dice, /no lo escribiste/, 'no puede usar el tuit de la otra persona'); assert.match((await V('PUT', con(tuit('vic', `${WEB}${v.ver}`)))).dice, /no lo escribiste/)
  assert.equal((await V('PUT', con(suyo))).ya, false); assert.deepEqual([(await I('GET')).ya, (await I('PUT', { arroba: 'vic', provincia: '01' })).c, (await I('PUT', { arroba: 'vic', mapa: false })).c, (await I('DELETE', { arroba: 'vic' })).quitada], [true, 403, 403, false])
  assert.equal((await V('PUT', { arroba: 'vic', provincia: '30' })).p, '30')
  // y desde el móvil, con otro tuit que sea posterior
  const M = navegador(), m = await M('POST', { arroba: 'vic' }); tuits.set('700000', ['vic', elDeX(m)]); assert.match((await M('PUT', con('https://x.com/vic/status/700000'))).dice, /ya no vale/)
  assert.equal((await M('PUT', con(tuit('vic', elDeX(m))))).ya, false); assert.deepEqual([(await V('GET')).ya, (await M('GET')).ya], [false, false], 'valen los dos navegadores')
})

test('la sesión: una cookie que la página no puede leer', async () => {
  const [A, a] = await apuntada('Ana'); assert.match(A.puesta, /^sesion=Ana\.[0-9a-f]{32}; Path=\/api; Max-Age=34560000; HttpOnly; SameSite=Lax; Secure$/)
  const r = await A('GET'); assert.deepEqual([r.a, r.n, r.ya, r.p], ['Ana', a.n, false, '28']); assert.match(A.puesta, /Max-Age=34560000/, 'se renueva en cada visita'); assert.deepEqual(await navegador()('GET'), { c: 200 })
  const X = navegador(); X.pon(`sesion=Ana.${'a'.repeat(32)}`); assert.equal((await X('GET')).ya, true, 'una clave inventada no vale'); assert.equal((await X('DELETE', { arroba: 'ana' })).quitada, false); X.pon('sesion=<b>.x'); assert.equal((await X('GET')).c, 200)
  assert.equal((await A('DELETE', { arroba: 'ana', sal: true })).quitada, false); assert.equal(A.galleta(), ''); assert.equal((await L.todas()).length, 1, 'cerrar la sesión no quita de la lista')
  const [B] = await apuntada('berto'); await L.quita('berto', null); assert.equal((await B('GET')).c, 404); assert.equal(B.galleta(), '')
})

test('quien se apuntó antes de que hubiera cookie', async () => {
  const { clave } = await L.apunta('leo', null, '50'), O = navegador(); let r = await O('PUT', { arroba: 'leo', clave }); assert.equal(r.ya, false); assert.equal(O.galleta(), `sesion=leo.${clave}`)
  r = await O('PUT', { arroba: 'leo', sella: tuit('leo', `${WEB}${r.ver}`) }); assert.equal(r.j, true, 'vale su tuit de entonces, sin marca')
})

test('el cargo sale de un tuit suyo y nadie lleva el de otra persona', async () => {
  await L.prepara([['otra', [['Cónsul en Cafés Raros', 'Por algo']]]]) // uno ya preparado para alguien que aún no ha entrado
  const [A] = await apuntada('ana'), [B] = await apuntada('berto'), [C] = await apuntada('carla'), pon = (n, a, t, de = a) => n('PUT', { arroba: a, enlace: tuit(de, t) })
  assert.match((await pon(A, 'ana', 'hoy dice Cosas', 'berto')).dice, /@berto, no de @ana/); assert.equal((await pon(A, 'ana', '🚀')).c, 400); assert.equal((await pon(A, 'ana', 'Ya tengo mi DNIA de la República del Simcluster')).c, 400); assert.equal(pega.veces.cargo, 0, 'nada de esto cuesta dinero')
  assert.deepEqual([(await pon(A, 'ana', 'FALLA dice x')).error], ['cargo'], 'si el modelo falla, no se inventa un cargo'); assert.equal((await pon(A, 'ana', 'hoy dice Teclados Rotos')).k[0], 'Director/a General de Teclados Rotos')
  assert.equal((await pon(B, 'berto', 'hoy dice los Teclados Rotos, Cafés Raros, Sillas')).k[0], 'Notario/a de Sillas', 'los dos primeros son de otra gente, aunque el puesto sea distinto'); assert.equal((await pon(C, 'carla', 'hoy dice Sillas, Teclados Rotos')).c, 502)
  const v = pega.veces.cargo; assert.equal((await pon(navegador(), 'ana', 'hoy dice Otra Cosa')).k[0], 'Director/a General de Teclados Rotos'); assert.equal(pega.veces.cargo, v, 'otra persona ni lo cambia ni gasta')
  const l = []; for (const q of ['Uno', 'Dos', 'Tres', 'Cuatro']) l.push(await pon(A, 'ana', `hoy dice ${q}`)); assert.deepEqual(l.map(r => r.quedan), [2, 1, 0, 0]); assert.match(l[3].k[0], /de Tres$/, 'se puede cambiar tres veces')
})

test('buscar sus tuits: una vez por persona y solo con los que son suyos', async () => {
  const [B, b] = await apuntada('bea'); assert.equal(b.busca, true); tuit('ajena', 'hoy dice Lo Ajeno'); tuit('bea', 'Ya tengo mi DNIA de la República del Simcluster'); tuit('bea', 'hoy dice Bicis, Patines, Patinetes')
  const suyos = pega.suyos; pega.suyos = a => [...suyos('ajena'), ...suyos(a), `https://x.com/${a}/status/999999999`]; let entra; const cargos = pega.cargos; pega.cargos = e => { entra = e; return cargos(e) }
  assert.equal((await navegador()('PUT', { arroba: 'bea', busca: true })).k, undefined); assert.equal(pega.veces.busca, 0, 'otra persona no puede gastar su búsqueda')
  const r = await Promise.all([1, 2].map(() => B('PUT', { arroba: 'bea', busca: true }))); assert.equal(pega.veces.busca, 1, 'dos pestañas a la vez, una búsqueda'); assert.match(r.find(x => x.k).k[0], /de Bicis$/); assert.equal(entra.tuits.length, 1)
  const o = []; for (let i = 0; i < 3; i++) o.push((await B('PUT', { arroba: 'bea', otro: true })).k[0].split(' de ').pop()); assert.deepEqual(o, ['Patines', 'Patinetes', 'Bicis'], '«Otro cargo» da la vuelta')
  const [S] = await apuntada('sola'), s = await S('PUT', { arroba: 'sola', busca: true }); assert.deepEqual([s.c, s.k, s.busca], [200, undefined, false], 'si no hay tuits, se pide un enlace')
})

test('los topes de gasto al día por conexión', async () => {
  const deUna = await Promise.all(Array.from({ length: 11 }, async (_, i) => { const n = navegador('8.8.8.8'); await n('POST', { arroba: `vac${i}` }); return n })); await Promise.all(deUna.map((n, i) => n('PUT', { arroba: `vac${i}`, busca: true }))); assert.equal(pega.veces.busca, 10)
  const [C] = await apuntada('carla'), c = await Promise.all(Array.from({ length: 21 }, () => C('PUT', { arroba: 'carla', enlace: tuit('carla', 'FALLA dice x') }).then(r => r.c))); assert.equal(c.filter(x => x === 429).length, 1)
})

test('con la clave de X se lee en X, menos si la cuenta es privada', async t => {
  process.env.X_BEARER_TOKEN = 'de-pega'; t.after(() => { delete process.env.X_BEARER_TOKEN }); pega.perfiles = { equis: { tuits: ['hoy dice Equis'] }, candado: { protected: true } }
  const [E] = await apuntada('equis'), [C] = await apuntada('candado'); assert.match((await E('PUT', { arroba: 'equis', busca: true })).k[0], /de Equis$/); assert.equal((await C('PUT', { arroba: 'candado', busca: true })).k, undefined); assert.deepEqual(pega.veces, { busca: 0, cargo: 1, x: 3 })
})

const pide = (f, ruta) => f.GET(new Request(WEB + ruta), { params: Promise.resolve({ u: ruta.split(/[/?]/)[2] }) }) // como lo llama Next.js
test('la página y la foto de cada persona solo se ven con su enlace', async () => {
  const [, a] = await apuntada('ana'), g = await L.compartida(a.ver.split(/[/?]/)[2]), { openGraph: { images: [{ url }] }, robots } = cabezaDe(g)
  assert.deepEqual(new Set(Object.keys(g)), new Set(['a', 'n', 't', 'k', 'p', 'j', 'ver']), 'a la página no le llega nada privado'); assert.equal(g.a, 'ana'); assert.match(url, /^\/u\/ana-[0-9a-f]{8}\/dnia\.png\?v=[0-9a-f]{4}$/); assert.equal(robots.index, false)
  for (const u of ['ana', 'ana-00000000', '', '__proto__', undefined]) assert.equal(await L.compartida(u), null); assert.equal((await pide(foto, '/u/ana-00000000/foto')).status, 404); assert.equal((await pide(tarjeta, '/u/ana-00000000/dnia.png')).headers.get('location'), `${WEB}/og.png`)
})

test('la tarjeta para X', async () => {
  const [, a] = await apuntada('ana'), r = await pide(tarjeta, a.ver.replace('?', '/dnia.png?')), b = Buffer.from(await r.arrayBuffer()); assert.equal(r.headers.get('content-type'), 'image/png'); assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [1200, 630])
})

test('lo de pega no llega a producción', async () => {
  const lee = f => readFile(new URL(`../${f}`, import.meta.url), 'utf8'); assert.match(await lee('instrumentation.js'), /NODE_ENV === 'development'[^\n]*import\('\.\/desarrollo\//)
  const { default: config } = await import('../next.config.mjs'); assert.equal(config('phase-production-build').turbopack, undefined); assert.ok(existsSync(new URL(`../${config('phase-development-server').turbopack.resolveAlias['@vercel/blob']}`, import.meta.url)))
})
