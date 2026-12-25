import { center } from './expedition.js'
import { trail } from './trail.js'

// Software map for browsers without WebGL. It shares all controls, collisions,
// real-time combat, dialogue and saves with the perspective camera.
export function atlas(root, w) {
  const canvas = document.createElement('canvas')
  canvas.className = 'vista'
  canvas.setAttribute('aria-label', 'Overhead mission view')
  root.prepend(canvas)
  const b = canvas.getContext('2d', { alpha: false })
  const antlers = new Path2D(
    'M-3 -2L-7 -5L-8 -10M-7 -5L-10 -7M-6 -5L-4 -9M3 -2L7 -5L8 -10M7 -5L10 -7M6 -5L4 -9',
  )
  const head = new Path2D('M-4 -1L-10 -2L-7 2L-4 3L-1 9H1L4 3L7 2L10 -2L4 -1Q0 -4 -4 -1Z')
  const terrain = trail(w.map)
  let unit = 20,
    px = 0,
    playerY = 0,
    width = 0,
    height = 0
  const project = (t) => ({
    x: width * 0.5 + (t.x - px) * unit,
    y: playerY - (t.z - w.p.z) * unit,
  })
  const circle = (x, y, r, color, stroke) => {
    b.beginPath()
    b.arc(x, y, r, 0, Math.PI * 2)
    b.fillStyle = color
    b.fill()
    if (stroke) {
      b.strokeStyle = stroke
      b.lineWidth = 2
      b.stroke()
    }
  }
  function draw() {
    const W = root.clientWidth,
      H = root.clientHeight
    if (!W || !H) return
    if (W !== width || H !== height) {
      width = W
      height = H
      const scale = Math.min(1.5, devicePixelRatio)
      canvas.width = W * scale
      canvas.height = H * scale
      b.scale(scale, scale)
    }
    unit = Math.min(W / 22, H / 25)
    px = center(w.map.id, w.p.z)
    playerY = H * (W < H ? 0.61 : 0.67)
    terrain.draw(b, w, W, H, unit, px, playerY)
    const dot = (t, c, r, label, below = false, outline = '#ffda8b') => {
      const { x, y } = project(t)
      const radius = unit * r
      if (r) {
        circle(x, y + 3, radius + 2, '#2017106b')
        circle(x, y, radius, c, outline)
        circle(x - radius * 0.2, y - radius * 0.23, radius * 0.55, '#fff6d519')
      }
      if (label) {
        b.font = 'bold 14px Source, sans-serif'
        b.textAlign = 'center'
        const length = b.measureText(label).width + 16
        const baseline = below ? y + radius + 22 : y - radius - 12
        b.beginPath()
        if (b.roundRect) b.roundRect(x - length / 2, baseline - 15, length, 21, 5)
        else b.rect(x - length / 2, baseline - 15, length, 21)
        b.fillStyle = '#051c21e0'
        b.fill()
        b.fillStyle = '#ffebba'
        b.fillText(label, x, baseline)
      }
    }
    if (w.relic) {
      dot(w.relic, '#143339', 0.64, 'Trace', false, '#5aead4')
      const { x, y } = project(w.relic)
      b.save()
      b.translate(x, y)
      b.rotate(w.time * 0.8)
      b.fillStyle = '#ffda79'
      for (let i = 0; i < 8; i++) {
        b.beginPath()
        b.moveTo(0, -unit * 0.59)
        b.lineTo(-unit * 0.11, 0)
        b.lineTo(unit * 0.11, 0)
        b.fill()
        b.rotate(Math.PI / 4)
      }
      circle(0, 0, unit * 0.16, '#6ceacf')
      b.restore()
    }
    if (w.verb === 'recover') {
      for (const f of w.leg.blocks) dot(f, '#514136', 1.54, '', false, '#826550')
      dot(w.leg.point, '#fcaa21', 1, 'Exit', true)
    }
    for (const f of w.leg.rocks || []) dot(f, '#343132', 1.3, '', false, '#826550')
    for (let i = w.count; i < w.points.length; i++) {
      const t = w.points[i]
      if (t.rejected || (w.verb === 'recover' && w.claimed && t.model === w.leg.correct)) continue
      const { x, y } = project(t)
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
      else if (t.kind === 'banner') dot(t, '#18595d', 0.68, i === 0 ? 'Left' : 'Right')
      else if (t.kind === 'display') dot(t, '#f5b342', 0.64)
      else dot(t, t.kind === 'watch' ? '#441f35' : '#f5b342', 0.61, t.revealed ? 'Collect' : '')
    }
    for (const f of w.followers) dot(f, '#ffc5a1', 0.48)
    if (w.verb === 'trail') dot(w.deer, '#c77b35', 0.61, 'Deer')
    if (w.verb === 'guard') dot(w.ward, '#3edccf', 0.91, 'Ward')
    for (const e of w.enemies)
      if (e.hp > 0) {
        if (e.charge > 0) circle(project(e.aim).x, project(e.aim).y, unit * e.radius, '#ff273697', '#ff303a')
        dot(e, '#361f35', e.boss ? 1.1 : 0.7, Math.ceil(e.hp) + ' HP', false, '#ff6753')
        const { x, y } = project(e)
        for (const k of [-1, 1]) circle(x + unit * 0.23 * k, y, unit * 0.1, '#ffc274')
      }
    if ((!w.points.length && !w.enemies.length) || ['sneak', 'leap'].includes(w.verb))
      dot(w.target, '#ef9926', 0.83, w.verb === 'deer' ? 'Deer' : '', true)
    if (w.verb === 'deer' || w.verb === 'trail') {
      const pos = project(w.verb === 'deer' ? w.target : w.deer)
      const scale = unit / (w.verb === 'deer' ? 17 : 22)
      b.save()
      b.translate(pos.x, pos.y)
      b.scale(scale, scale)
      b.fillStyle = b.strokeStyle = '#4c2b1b'
      b.lineWidth = 1.8
      b.stroke(antlers)
      b.fill(head)
      b.restore()
    }
    if (w.disc) dot(w.disc, '#fda634', 0.37)
    const p = project(w.p)
    if (w.atk) circle(p.x, p.y, unit * 2.2, '#ffe67977', '#ffe679')
    circle(p.x, p.y, unit * 0.83, '#08222980', '#ffe7a4')
    b.save()
    b.translate(p.x, p.y)
    b.rotate(w.p.facing)
    b.scale(unit * (1 + w.p.y * 0.16), unit * (1 + w.p.y * 0.16))
    b.fillStyle = '#ffe77b'
    b.beginPath()
    b.moveTo(-0.32, -0.96)
    b.lineTo(0, -1.42)
    b.lineTo(0.32, -0.96)
    b.fill()
    circle(0, 0, 0.71, '#127777')
    b.fillStyle = '#eb5b24'
    b.fillRect(-0.52, 0.05, 1.04, 0.25)
    b.fillRect(-0.33, 0.24, 0.29, 0.75)
    circle(0, -0.12, 0.45, '#271925')
    circle(0, 0.3, 0.19, '#372034')
    circle(0, 0.15, 0.09, '#ffb942')
    b.restore()
    dot({ ...w.p, z: w.p.z - 1 }, '', 0, 'You', true)
  }
  return {
    flat: true,
    draw,
    project(t) {
      const { x, y } = project(t)
      return { x, y: y - unit * 0.9 - 36 }
    },
    event() {},
    destroy() {
      terrain.destroy()
      canvas.remove()
      canvas.width = 0
    },
  }
}
