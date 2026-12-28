// npm run juego:prepara: los cargos de la comunidad, hechos antes de abrir. Quien ya tenga cargo lo ve nada más escribir su arroba, y a quien le nominen le sale el suyo.
//   npm run juego:prepara -- lista una_arroba --gasta 5    a quién sigue esa cuenta, con --seguidores quién la sigue → .data/1-gente.txt
//   npm run juego:prepara -- lee --gasta 8               los tuits de la última semana de esa gente y el cargo que sale de ellos → .data/2-cargos.txt. Con --ya en vez de --gasta, solo el cargo de quien ya tiene los tuits en comunidad.json
//   npm run juego:prepara -- sube --ya                   guarda en la web los cargos que hayas dejado en el fichero
// Sin --gasta ni --ya solo cuenta lo que haría. --gasta es lo máximo que se puede gastar en X, en dólares. Si se corta, se repite la orden y sigue por donde iba, sin pagar dos veces.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { CONFIG } from '../lib/juego/config.js'
import { PUESTOS } from '../lib/juego/datos.js'

process.env.URNA_FICHERO ??= fileURLToPath(new URL('../.data/pais.json', import.meta.url))
const { conModelo, propios } = await import('../lib/juego/cargo.js'), { limpia } = await import('../lib/juego/pais.js'), { urna } = await import('../lib/juego/urna.js'), { provinciaDe, x } = await import('../lib/juego/x.js')
const PERFIL = .01, TUIT = .005, IA = .003, SEMANA = 7 * 864e5, MINIMO = 3 // con menos de tres tuits en la semana no hay de dónde sacar un cargo
const { tuits: CUANTOS } = CONFIG.lectura
const dolar = n => `${n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`, gente = n => `${n} ${n === 1 ? 'persona' : 'personas'}`
const liso = s => String(s ?? '').replace(/[\s|]+/g, ' ').trim()

// Quién parece de la comunidad: primero quien habla de tecnología y es de aquí, luego quien habla de tecnología en castellano y después el resto de la gente de aquí. En cada grupo, antes las cuentas más conocidas.
const TECH = /\b(ia|ai|devs?|developer|devrel|devops|software|c[oó]digo|coding|coder|program\w*|engineer\w*|ingenier\w*|founder|startups?|producto?|dise[ñn]\w*|design\w*|data|datos|agentes?|agents?|webs?|front-?end|back-?end|full-?stack|cto|llms?|open ?source|tech|tecnolog\w*|build\w*|saas|maker|indie ?hacker|machine learning|ux|ui|apps?|python|javascript|typescript|react|rust|linux)\b/i
const AQUI = /espa[ñn]a|spain|catalu|catalonia|euskadi|galicia|andaluc|🇪🇸/i, CASTELLANO = /(^|\s)(de|en|que|con|para|los|las|una|un|mi|y|el|la|del|por|hago|soy)(?=\s)/gi
export const pinta = p => { const aqui = !!provinciaDe(p.lugar) || AQUI.test(p.lugar) || AQUI.test(p.bio); if (p.privada || !(aqui || (p.bio.match(CASTELLANO) ?? []).length > 1)) return 0; return TECH.test(p.bio) ? aqui ? 3 : 2 : aqui ? 1 : 0 }

export async function prepara(args, { en = fileURLToPath(new URL('../.data/', import.meta.url)), di = console.log } = {}) {
  const F = { datos: join(en, 'comunidad.json'), gente: join(en, '1-gente.txt'), cargos: join(en, '2-cargos.txt') }; mkdirSync(en, { recursive: true })
  const datos = existsSync(F.datos) ? JSON.parse(readFileSync(F.datos, 'utf8')) : {}, guarda = () => writeFileSync(F.datos, JSON.stringify(datos)) // por arroba en minúsculas: su perfil y, cuando los tenga, sus cargos
  const lineas = f => existsSync(f) ? readFileSync(f, 'utf8').split('\n').map((l, i) => [l.trim(), i + 1]).filter(([l]) => l && !l.startsWith('#')) : []
  const apunta = (f, cabeza, l) => { if (!existsSync(f)) writeFileSync(f, `${cabeza}\n\n`); appendFileSync(f, l.map(s => `${s}\n`).join('')) }
  const g = args.indexOf('--gasta'), gasta = g < 0 ? 0 : Number(String(args[g + 1]).replace(',', '.')), [orden, arroba] = args.filter((v, i) => !v.startsWith('--') && (g < 0 || i !== g + 1))
  if (g >= 0 && !(gasta > 0)) throw new Error('Pon cuánto como mucho, en dólares: --gasta 5')
  const pideClave = () => { if (!process.env.X_BEARER_TOKEN) throw new Error('Falta X_BEARER_TOKEN en .env.') }

  if (orden === 'lista') {
    pideClave()
    const a = limpia(arroba), que = args.includes('--seguidores') ? 'followers' : 'following'; if (!a) throw new Error('Di de quién: npm run juego:prepara -- lista una_arroba')
    const p = await x.perfil(a); if (!p) throw new Error(`En X no está la cuenta @${a}.`)
    const son = que === 'followers' ? p.siguen : p.sigue, dice = que === 'followers' ? `A @${p.a} le siguen ${gente(son)}` : `@${p.a} sigue a ${gente(son)}`
    if (!gasta) return di(`${dice}. Traer la lista entera cuesta ${dolar(son * PERFIL)}. Con --gasta 5 se traen ${son < 500 ? 'todas' : 'las 500 primeras'}. Mirar esto ha costado ${dolar(PERFIL)}.`)
    const cuantas = Math.min(son || Infinity, Math.floor(gasta / PERFIL + 1e-9)); if (cuantas < 1) throw new Error(`Con ${dolar(gasta)} no llega para nadie.`)
    const l = await x.lista(p, que, cuantas), nueva = l.filter(q => !datos[q.a.toLowerCase()]); for (const q of nueva) datos[q.a.toLowerCase()] = q; guarda()
    const vale = nueva.map(q => [pinta(q), q]).filter(([n]) => n).sort((m, n) => n[0] - m[0] || n[1].siguen - m[1].siguen).map(([, q]) => q)
    apunta(F.gente, '# A quién se le van a leer los tuits, por orden. Borra a quien no quieras y añade a quien falte: basta con la arroba, una por línea.', vale.map(q => `@${q.a} | ${q.siguen.toLocaleString('es-ES')} seguidores | ${liso(q.bio)}`))
    return di(`${dice}. Han llegado ${l.length} y ${vale.length} de ellas parecen de la comunidad. Ha costado ${dolar((l.length + 1) * PERFIL)}.\nRepásalas en ${F.gente} antes de leer sus tuits.`)
  }

  if (orden === 'lee') {
    const todas = [...new Set(lineas(F.gente).map(([l]) => limpia(l.split(/[\s|]/)[0])).filter(Boolean).map(a => a.toLowerCase()))], faltan = todas.filter(id => !datos[id]?.cargos && !datos[id]?.calla)
    if (!todas.length) throw new Error(`No hay nadie en ${F.gente}. Empieza por: npm run juego:prepara -- lista una_arroba`)
    const precio = id => datos[id]?.tuits ? 0 : CUANTOS * TUIT + (datos[id]?.id ? 0 : PERFIL)
    if (!gasta && !args.includes('--ya')) return di(`Quedan ${gente(faltan.length)} por leer. Cuesta como mucho ${dolar(faltan.reduce((n, id) => n + precio(id), 0))} en X y ${dolar(faltan.length * IA)} en OpenAI.`)
    if (gasta) pideClave() // con --ya y sin --gasta salen los cargos de quien ya tiene los tuits apuntados en comunidad.json, y X no hace falta
    if (!process.env.OPENAI_API_KEY) throw new Error('Falta OPENAI_API_KEY en .env.')
    let queda = gasta, gastado = 0, hechas = 0, parado = ''; const callan = [], fallan = [], cola = gasta ? [...faltan] : faltan.filter(id => !precio(id))
    const una = async id => {
      const tope = precio(id); if (tope > queda + 1e-9) { parado ||= 'Se ha llegado a lo que has puesto en --gasta.'; return } queda -= tope; let real = 0 // se aparta el máximo, y lo que no se use vuelve
      try {
        if (!datos[id]?.id && !datos[id]?.tuits) { real += PERFIL; const p = await x.perfil(id); if (!p) { fallan.push(id); return } datos[id] = p }
        const p = datos[id]; if (p.privada) { p.calla = 1; callan.push(p.a); return }
        if (!p.tuits) { const l = await x.tuits(p, CUANTOS, Date.now() - SEMANA); real += l.length * TUIT; const suyos = propios(l); if (suyos.length < MINIMO) { p.calla = 1; callan.push(p.a); return } p.tuits = suyos }
        const c = await conModelo({ bio: p.bio.slice(0, 300), tuits: p.tuits.map(t => t.slice(0, 600)) }); if (!c.length) { fallan.push(p.a); return } // los tuits se quedan apuntados: ya están pagados
        p.cargos = c.map(q => q.slice(0, 2)); p.de = liso(p.tuits[c[0][2] - 1] ?? 'su biografía'); delete p.tuits; hechas++
        apunta(F.cargos, `# Lo que se sube a la web. Borra la línea de quien no quieras y cambia el texto que quieras. Debajo de cada cargo va el tuit del que sale, que no se sube.\n# Los puestos se escriben con barra, como «Director/a General», para que cada cual elija.`, [`@${p.a} | ${c[0][0]} | ${c[0][1]}`, `#   ${p.de}`])
      } catch (e) { if (e.sinSaldo) parado = 'X dice que no queda saldo, o que se ha llegado al límite de la consola.'; else fallan.push(id); if (fallan.length > 9 && !hechas) parado = `X está fallando: ${e.message}.` } finally { queda += tope - real; gastado += real; guarda() }
    }
    await Promise.all(Array.from({ length: 4 }, async () => { while (cola.length && !parado) await una(cola.shift()) }))
    const nombres = l => l.map(a => `@${a}`).join(', ')
    return di([`${gente(hechas)} con cargo nuevo. X ha costado ${dolar(gastado)}, y OpenAI unos ${dolar(hechas * IA)}.`, parado, callan.length && `Sin cargo, por escribir menos de ${MINIMO} tuits esta semana o tener la cuenta privada: ${nombres(callan)}.`, fallan.length && `No han salido, y se vuelven a intentar si repites la orden: ${nombres(fallan)}.`, `Repasa los cargos en ${F.cargos} antes de subirlos.`].filter(Boolean).join('\n'))
  }

  if (orden === 'sube') {
    const l = lineas(F.cargos).map(([s, n]) => { const [a, cargo, porque, ...mas] = s.split('|').map(t => t.trim()); return { n, id: limpia(a)?.toLowerCase(), cargo, porque, mal: !limpia(a) || !cargo || !porque || mas.length || cargo.length > 90 || porque.length > 110 || !PUESTOS.some(p => cargo.startsWith(`${p} `)) } }), mal = l.filter(q => q.mal)
    if (!l.length) throw new Error(`No hay cargos en ${F.cargos}.`)
    if (mal.length) throw new Error(`Repasa ${mal.length === 1 ? 'la línea' : 'las líneas'} ${mal.map(q => q.n).join(', ')} de ${F.cargos}. Cada una es «@arroba | cargo | motivo», y el cargo empieza por uno de los puestos de js/datos.js.`)
    const donde = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL ? 'la web publicada' : `los datos locales, ${process.env.URNA_FICHERO}`
    if (!args.includes('--ya')) return di(`Se subirían ${gente(l.length)} a ${donde}. No sale nadie en el mapa ni en la lista por esto. Para hacerlo: npm run juego:prepara -- sube --ya`)
    let suben = 0
    for (const { id, cargo, porque } of l) {
      const p = datos[id] ?? { a: id }, v = await urna.lee('padron', id); if (v?.cargos || v?.fuera || v?.v) continue // quien ya tiene cargo, se ha retirado o está fuera por moderación se queda como está
      await urna.guarda('padron', id, { a: p.a, ...(!v && { m: 1 }), t: Date.now(), ...(p.nombre && { nom: p.nombre.slice(0, 40) }), p: provinciaDe(p.lugar ?? ''), ...v, cargos: [[cargo, porque], ...(p.cargos ?? []).slice(1)], cual: 0, ct: Date.now() }); suben++
      const foto = !await urna.lee('fotos', id) && await x.foto(p.foto).catch(() => null); if (foto) await urna.guarda('fotos', id, { t: Date.now(), ...foto })
    }
    return di(`${gente(suben)} con su cargo en ${donde}.${suben < l.length ? ` ${l.length - suben} ya lo tenían o se han retirado.` : ''}`)
  }
  throw new Error('Órdenes: lista, lee y sube. Están explicadas al principio de scripts/prepara.mjs.')
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await prepara(process.argv.slice(2)).catch(e => { console.error(e.message); process.exitCode = 1 })
