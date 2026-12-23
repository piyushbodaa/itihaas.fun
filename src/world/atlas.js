import { center } from './expedition.js'

// Software map for browsers without WebGL. It shares all controls, collisions,
// real-time combat, dialogue and saves with the perspective camera.
export function atlas(root, w) {
  const canvas = document.createElement('canvas')
  canvas.className = 'vista'
  root.prepend(canvas)
  const b = canvas.getContext('2d')
  let unit = 20,
    px = 0,
    pz = 0
  const project = (t) => ({
    x: canvas.width * 0.5 + (t.x - px) * unit,
    y: canvas.height * 0.7 - (t.z - pz) * unit,
  })
  function draw(dt) {
    const W = (canvas.width = root.clientWidth),
      H = (canvas.height = root.clientHeight)
    unit = Math.min(W / 22, H / 25)
    px = center(w.map.id, w.p.z)
    pz = w.p.z
    b.fillStyle = '#183b36'
    b.fillRect(0, 0, W, H)
    const dot = (t, c, r, label) => {
      const { x, y } = project(t)
      b.fillStyle = c
      b.beginPath()
      b.arc(x, y, unit * r, 0, Math.PI * 2)
      b.fill()
      if (label) {
        b.font = 'bold 15px Source'
        b.textAlign = 'center'
        b.fillStyle = '#ffebba'
        b.fillText(label, x, y - unit * r - 5)
      }
    }
    for (let i = Math.floor(pz) - 15; i < pz + 40; i++) {
      const { x, y } = project({ x: center(w.map.id, i), z: i })
      b.fillStyle = w.verb === 'sail' ? '#247893' : i % 2 ? '#79583e' : '#76583f'
      b.fillRect(x - unit * 9.2, y - unit, unit * 18.4, unit + 1)
      for (const k of [-1, 1])
        dot({ x: center(w.map.id, i) + k * 10, z: i }, i % 3 ? '#525f2e' : '#708040', 1.43)
    }
    if (w.relic) dot(w.relic, '#4fdcc4', 0.52, 'Trace')
    for (let i = w.count; i < w.points.length; i++) {
      const t = w.points[i],
        { x, y } = project(t)
      if (t.kind === 'watch' && !t.blind) {
        b.fillStyle = '#e32c2099'
        b.beginPath()
        b.moveTo(x, y)
        b.arc(x, y, unit * 7.6, t.facing - 2.28, t.facing - 0.86)
        b.fill()
      }
      if (t.kind === 'log') {
        b.fillStyle = '#c0763c'
        b.fillRect(x - unit * 9, y - unit * 0.3, unit * 18, unit * 0.6)
      } else if (t.kind === 'gate') for (const k of [-1, 1]) dot({ ...t, x: t.x + k * 2.6 }, '#ffc86f', 0.36)
      else dot(t, t.kind === 'watch' ? '#441f35' : '#f5b342', 0.61, t.revealed ? 'Collect' : '')
    }
    if (w.verb === 'recover') {
      for (const f of w.leg.blocks) dot(f, '#363331', 1.54)
      dot(w.leg.point, '#fcaa21', 1, 'Exit')
    }
    for (const f of w.followers) dot(f, '#ffc5a1', 0.48)
    for (const f of w.leg.rocks || []) dot(f, '#343132', 1.3)
    if (w.verb === 'trail') dot(w.deer, '#c77b35', 0.61, 'Deer')
    if (w.verb === 'guard') dot(w.ward, '#3edccf', 0.91, 'Ward')
    for (const e of w.enemies)
      if (e.hp > 0) {
        if (e.charge) dot(e.aim, '#ff273697', e.radius)
        dot(e, '#361f35', e.boss ? 1.1 : 0.7, e.hp + ' HP')
      }
    if ((!w.points.length && !w.enemies.length) || ['sneak', 'leap'].includes(w.verb))
      dot(w.target, '#ffd482', 0.83, w.verb === 'deer' ? 'Deer' : '')
    if (w.disc) dot(w.disc, '#fda634', 0.37)
    if (w.atk) dot(w.p, '#ffe67977', 2.2)
    const p = project(w.p)
    b.save()
    b.translate(p.x, p.y)
    b.rotate(w.p.facing)
    b.fillStyle = '#ffe77b'
    b.beginPath()
    b.moveTo(-unit * 0.5, 0)
    b.lineTo(0, -1.24 * unit)
    b.lineTo(0.5 * unit, 0)
    b.fill()
    b.restore()
    dot(w.p, '#fff4be', 0.78 + w.p.y * 0.2)
    dot(w.p, '#128883', 0.58 + w.p.y * 0.2, 'You')
  }
  return {
    flat: true,
    draw,
    project,
    event() {},
    destroy() {
      canvas.remove()
    },
  }
}
