// La página de espera sin claves, sin red y sin gastar: X, OpenAI y Unavatar son de pega. El almacén está en almacen.mjs
// Lo usan `npm run dev` y las pruebas.
Object.assign(process.env, { BLOB_READ_WRITE_TOKEN: 'de-pega', OPENAI_API_KEY: 'de-pega' }); for (const k of ['X_BEARER_TOKEN', 'UNAVATAR_KEY', 'LISTA_FICHERO']) delete process.env[k]

export const pega = {
  tuit: id => null, // qué hay en X con ese número: [autor, texto]
  suyos: arroba => [], // los enlaces que encuentra la búsqueda de tuits de alguien
  cargos: entrada => [], // lo que escribe el modelo: [{ puesto, destino, porque, tuit }]
  perfiles: {}, // lo que contesta la API de X, si se pone X_BEARER_TOKEN: { arroba: { protected, tuits } }
  sinRed: false, // t.co no contesta
  veces: { busca: 0, cargo: 0, x: 0 }, // cuántas peticiones de las que cuestan dinero se han hecho
}
const cortos = [], acorta = t => t.replace(/https?:\/\/\S+/g, u => { const c = `https://t.co/${cortos.push(u) - 1}`; return `<a href="${c}">${c}</a>` })
const deOpenAI = (o, ...antes) => Response.json({ status: 'completed', usage: { input_tokens: 0, output_tokens: 0 }, output: [...antes, { content: [{ type: 'output_text', text: JSON.stringify(o) }] }] })

export const SITIOS = {
  'publish.x.com': async u => {
    const id = /status\/(\d+)$/.exec(u.searchParams.get('url'))?.[1], t = await pega.tuit(id); if (!t) return new Response('', { status: 404 })
    return Response.json({ author_url: `https://x.com/${t[0]}`, author_name: t[0], html: `<p>${acorta(t[1])}</p>` })
  },
  't.co': u => { if (pega.sinRed) throw new Error('sin red'); return new Response(null, { status: 301, headers: { location: cortos[u.pathname.slice(1)] } }) },
  'unavatar.io': () => new Response('', { status: 404 }),
  'api.x.com': u => {
    pega.veces.x++; const [, a] = /username\/(\w+)/.exec(u.pathname) ?? [], [, id] = /users\/(\w+)\/tweets/.exec(u.pathname) ?? [], p = pega.perfiles[a ?? id]
    return Response.json({ data: a ? p && { id: a, description: '', protected: !!p.protected } : p.tuits.map(text => ({ text })) })
  },
  'api.openai.com': async (u, { body }) => {
    const pide = JSON.parse(body)
    if (!pide.tools) { pega.veces.cargo++; const cargos = await pega.cargos(JSON.parse(pide.input)); return cargos ? deOpenAI({ cargos }) : Response.json({ error: { code: 'de_pega' } }, { status: 400 }) }
    pega.veces.busca++; const l = await pega.suyos(/@(\w+)/.exec(pide.input)[1]); return l ? deOpenAI({ perfil: '', tuits: l.map(url => ({ url })) }, { type: 'web_search_call' }) : Response.json({ error: { code: 'de_pega' } }, { status: 400 })
  },
}
// Todo lo que sale por fetch pasa por aquí, y lo que no esté en SITIOS no sale. Se define así, y no con una asignación, porque Next.js vuelve a poner el suyo cada vez que recarga un fichero
const deVerdad = globalThis.fetch
const dePega = async (que, o) => {
  const u = new URL(que.url ?? que), f = SITIOS[u.host]; if (f) return f(u, o)
  if (/^(localhost|127\.0\.0\.1)$/.test(u.hostname)) return deVerdad(que, o)
  throw new Error(`En local no se debería llamar a ${u.host}`)
}
Object.defineProperty(globalThis, 'fetch', { configurable: true, get: () => dePega, set() {} })
