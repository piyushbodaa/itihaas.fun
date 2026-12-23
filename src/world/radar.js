import { center } from './expedition.js'

// North stays at the top. A missed turn remains visible even when the camera
// has already moved past it. Both choices always have the same colour.
export function radar(canvas, w) {
  const ctx = canvas.getContext('2d')
  const scale = 7.4
  const to = (t) => [128 + (t.x - w.p.x) * scale, 160 - (t.z - w.p.z) * scale]
  function mark(t, fill, radius, kind) {
    const [x, y] = to(t)
    ctx.beginPath()
    ctx.fillStyle = fill
    if (kind === 'diamond') {
      ctx.moveTo(x, y - radius)
      ctx.lineTo(x + radius, y)
      ctx.lineTo(x, y + radius)
      ctx.lineTo(x - radius, y)
    } else ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.closePath()
    ctx.strokeStyle = '#0a1618'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fill()
  }
  let last = -1
  return () => {
    if (w.time - last < 0.065) return
    last = w.time
    const v = w.verb
    ctx.clearRect(0, 0, 256, 256)
    ctx.fillStyle = '#061e21a8'
    ctx.fillRect(0, 0, 256, 256)
    ctx.beginPath()
    for (const k of [1, -1])
      for (let i = -18; i <= 24; i++) {
        const z = w.p.z + (k === 1 ? i : 6 - i)
        ctx.lineTo(...to({ x: center(w.map.id, z) + 8.6 * k, z }))
      }
    ctx.closePath()
    ctx.fillStyle = v === 'sail' ? '#146988' : '#b57e4e8f'
    ctx.fill()
    ctx.lineWidth = 2
    ctx.strokeStyle = '#dfc397a6'
    ctx.stroke()
    if (w.relic) mark(w.relic, '#63ead6', 8, 'diamond')
    for (const rock of w.leg.blocks || w.leg.rocks || []) mark(rock, '#35241c', 10)
    for (const f of w.followers) mark(f, '#f5f2dc', 5)
    for (const e of w.enemies)
      if (e.hp > 0) {
        if (e.charge > 0) mark(e.aim, '#ff2e2480', e.radius * scale)
        mark(e, '#ff5733', e.boss ? 12 : 7)
      }
    if (v === 'guard') mark(w.ward, '#55e4ff', 10, 'diamond')
    if (v === 'sneak' || v === 'leap')
      for (const t of w.points) {
        if (v === 'sneak') {
          ctx.beginPath()
          const [x, y] = to(t)
          ctx.moveTo(x, y)
          ctx.arc(x, y, scale * 7.6, t.facing - 2.28, t.facing - 0.86)
          ctx.fillStyle = t.blind ? '#258e9b77' : '#ff413977'
          ctx.fill()
          mark(t, t.blind ? '#acffef' : '#ff5234', 7)
        } else {
          const [x, y] = to(t)
          ctx.fillStyle = '#ffe2ae'
          ctx.fillRect(x - scale * 9, y - 2, scale * 18, 4)
        }
      }
    if (v === 'choose' || (v === 'recover' && !w.claimed)) {
      for (const t of w.points) if (!t.rejected) mark(t, '#ffdc58', 10, 'diamond')
      if (v === 'recover') mark(w.leg.point, '#fff2cd', 5)
    } else {
      if (!['leap', 'sneak', 'recover'].includes(v))
        for (const t of w.points.slice(w.count)) mark(t, '#ecc685', 5)
      const t = w.target
      const [x, y] = to(t),
        k = Math.hypot(x - 128, y - 128)
      const f = 108 / Math.max(k, 108)
      mark(
        { x: w.p.x + ((x - 128) * f) / scale, z: w.p.z + (32 - (y - 128) * f) / scale },
        '#ffdc58',
        10,
        'diamond',
      )
    }
    ctx.save()
    ctx.translate(128, 160)
    ctx.rotate(w.p.facing)
    ctx.beginPath()
    ctx.moveTo(0, -17)
    ctx.lineTo(10, 11)
    ctx.lineTo(0, 7)
    ctx.lineTo(-10, 11)
    ctx.closePath()
    ctx.strokeStyle = '#003339'
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.fillStyle = '#fff'
    ctx.fill()
    ctx.restore()
  }
}
