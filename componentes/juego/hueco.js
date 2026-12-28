// En qué punto de una provincia va su marca: dentro, y donde menos tape los nombres y las demás marcas. Mide el mapa ya pintado
const cerca = (r, b, m = 24) => r.x < b.x + b.width + m && r.x + r.width > b.x - m && r.y < b.y + b.height + m && r.y + r.height > b.y - m
// Cuánto pisa a la caja r una marca puesta en x, y
const pisa = (x, y, r) => Math.max(0, Math.min(x + 11, r.x + r.width) - Math.max(x - 11, r.x)) * Math.max(0, Math.min(y + 16, r.y + r.height) - Math.max(y - 11, r.y))

export function hueco(mapa, p, puestas) {
  const tierra = mapa.querySelector(`[data-id="${p}"]`), b = tierra.getBBox(), suyo = mapa.querySelector(`[data-r="${p}"]`).getBBox()
  const nombres = [...mapa.querySelectorAll('.letras text')].map(t => t.getBBox()).filter(r => cerca(r, b)), dentro = (x, y) => tierra.isPointInFill(new DOMPoint(x, y))
  let mejor = null
  for (let i = 1; i < 16; i++) for (let j = 1; j < 16; j++) {
    const x = b.x + b.width * i / 16, y = b.y + b.height * j / 16 - 16
    if (!dentro(x, y + 16) || !dentro(x, y + 13)) continue
    const coste = nombres.reduce((s, r) => s + pisa(x, y, r) * 4, 0)
      + puestas.reduce((s, q) => s + pisa(x, y, { x: q[0] - 11, y: q[1] - 11, width: 22, height: 27 }) * 6, 0)
      + [[-9, 0], [9, 0], [0, -9], [0, 0]].filter(([a, c]) => !dentro(x + a, y + c)).length * 12
      + Math.hypot(x - suyo.x - suyo.width / 2, y - suyo.y - suyo.height / 2) * .8
    if (!mejor || coste < mejor[2]) mejor = [x, y, coste]
  }
  return mejor ? mejor.slice(0, 2) : [b.x + b.width / 2, b.y + b.height / 2 - 16]
}
