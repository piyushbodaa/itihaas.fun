import { exhibits } from './finds.js'
import * as T from 'three'
import { TAU, part, group, tint } from './sculpt.js'
import { beast, compass, traveller, shade } from './cast.js'
import { center, terrain, distance, seed, battle } from './expedition.js'

const gold = '#ffbd48',
  teal = '#078985',
  brown = '#5b3327',
  cream = '#fff2ba',
  red = '#e43916',
  ink = '#231f32'
export function halo(parent, color, r, inner = 0.85, span = TAU) {
  const m = new T.MeshBasicMaterial({
    color,
    opacity: 0.8,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const obj = new T.Mesh(new T.RingGeometry(r * inner, r, 48, 1, -Math.PI / 2 - span * 0.5, span), m)
  obj.rotation.x = -Math.PI / 2
  parent.add(obj)
  return obj
}
function fire(parent, m, x, y, z) {
  return part(
    parent,
    m,
    (s) => {
      for (let i = 0; i < 5; i++) {
        const a = (TAU * i) / 5
        s.rod(
          [Math.cos(a) * 0.094, 0, Math.sin(a) * 0.11],
          [Math.cos(a) * 0.152, 0.382 + 0.132 * (i % 3), Math.sin(a) * 0.097],
          0.124,
          '#ff6812',
          0.005,
        )
      }
      s.orb(0, 0.128, 0, 0.23, 0.24, 0.23, '#ffce36')
      s.orb(0, 0.037, 0, 0.26, 0.125, 0.269, cream)
    },
    x,
    y,
    z,
  )
}
function vessel(s) {
  const wood = '#904124'
  for (let j = 0; j < 2; j++) {
    const k = j === 0 ? -1 : 1
    for (let i = 0; i < 8; i++) {
      const end = (t) => [
        k * 0.79 * Math.sin((Math.PI * t) / 8),
        0.54 + 0.41 * Math.pow((t - 4) / 4, 4),
        (t - 4) * 0.624,
      ]
      const base = (t) => [k * 0.48 * Math.sin((Math.PI * t) / 8), -0.05, (t - 4) * 0.574]
      s.quad(base(i), end(i), end(i + 1), base(i + 1), brown, wood, wood, brown)
      s.rod(end(i), end(i + 1), 0.057, gold, 0.057)
      s.rod(base(i), base(i + 1), 0.053, brown)
    }
    s.box(0, 0.236, k * 0.87, 1.05, 0.123, 0.43, wood)
  }
  s.box(0, 0.139, 0, 1.12, 0.16, 2.74, wood)
  s.rod([0, 0.36, -2.32], [0, 1.48, -2.32], 0.065, brown)
  s.tri([0, 1.51, -2.32], [0, 1.05, -2.32], [0.225, 1.31, -1.66], red)
}
function marker(s, k) {
  s.rod([0, 0.07, 0], [0, 2.7, 0], 0.062, brown, 0.044)
  s.orb(0, 2.74, 0, 0.091, 0.14, 0.091, gold)
  s.quad([-0.51, 2.55, 0], [0.51, 2.55, 0], [0.51, 1.07, 0.08], [-0.51, 1.07, 0.08], k)
  s.tri([-0.51, 1.07, 0.08], [0.51, 1.07, 0.08], [0, 0.69, 0.15], k)
  s.rod([-0.63, 2.57, 0], [0.63, 2.57, 0], 0.047, gold)
  for (let j of [-1, 1]) {
    s.rod([j * 0.46, 2.51, 0.022], [j * 0.46, 1.08, 0.101], 0.016, gold)
    s.pipe(
      [
        [0, 2.28, 0.05],
        [j * 0.314, 1.8, 0.082],
        [0, 1.33, 0.089],
      ],
      0.03,
      cream,
    )
  }
  s.orb(0, 1.765, 0.088, 0.11, 0.177, 0.069, gold)
}
function item(s, k, r, side) {
  if (k === 'banner') return marker(s, side === 0 ? teal : '#a63428')
  if (k === 'gate') {
    for (let j of [-1, 1]) {
      s.rod([2.6 * j, -0.5, 0], [2.6 * j, 2.1, 0], 0.092, brown)
      s.tri([2.6 * j, 2.11, 0], [2.6 * j, 1.52, 0], [3.4 * j, 1.86, 0.17], red)
      s.orb(2.6 * j, 2.13, 0, 0.115, 0.114, 0.106, gold)
      s.rod([2.6 * j, 0.79, 0], [2.6 * j, 1.07, 0], 0.105, cream)
    }
  } else if (k === 'gong') {
    for (let j of [-1, 1]) s.rod([0.98 * j, 0, 0], [0.98 * j, 2.73, 0], 0.123, brown)
    s.box(0, 2.69, 0, 2.59, 0.2, 0.24, red)
    s.rod([0, 1.53, -0.06], [0, 1.53, 0.072], 0.829, gold, 0.829, 24)
    s.rod([0, 1.53, 0.08], [0, 1.53, 0.139], 0.702, '#a44821', 0.702, 24)
    s.orb(0, 1.53, 0.164, 0.329, 0.329, 0.18, gold)
  } else if (k === 'brazier' || k === 'ward') {
    s.profile(
      0,
      0,
      0,
      [
        [0, 0.453],
        [0.116, 0.48],
        [0.32, 0.18],
        [0.945, 0.124],
        [1.099, 0.511],
        [1.22, 0.52],
        [1.22, 0],
      ],
      brown,
    )
    s.rod([0, 1.161, 0], [0, 1.229, 0], 0.54, gold)
    if (k === 'ward') {
      s.box(0, 1.39, 0, 0.58, 0.288, 0.31, teal)
      s.box(0, 1.393, 0, 0.58, 0.07, 0.334, gold)
    }
  } else if (k === 'valve') {
    s.box(0, 0.557, 0, 1.7, 1.29, 0.48, brown)
    for (const j of [-1, 1]) s.box(0.84 * j, 0.77, 0.12, 0.28, 1.74, 0.69, '#ad5631')
    s.box(0, 1.433, 0, 2.15, 0.241, 0.7, '#bc7341')
  } else if (k === 'log') {
    for (let j = -4; j < 5; j++) {
      s.rod([j * 2 - 1.04, 0.32, 0], [j * 2 + 1.04, 0.32, 0], 0.36, brown)
      for (const d of [-0.15, 0.12]) s.rod([j * 2 + d, 0.32, 0], [j * 2 + d + 0.087, 0.32, 0], 0.384, gold)
    }
  } else if (k === 'track') {
    for (let j = 0; j < 5; j++) s.orb(0.156 * (j % 2), 0.082, j * 0.19, 0.061, 0.031, 0.114, cream)
  } else if (k === 'dig') {
    for (let j = 0; j < 12; j++)
      s.rock(
        (r() - 0.5) * 2.36,
        0.16,
        (r() - 0.5) * 1.5,
        0.53,
        0.46 + 0.943 * r(),
        0.47,
        tint('#ae7248', 0.8 + r() * 0.45),
        r,
      )
  } else if (k === 'take' || k === 'cache') {
    s.box(0, 0.341, 0, 1.07, 0.7, 0.74, brown)
    s.box(0, 0.67, 0, 1.128, 0.197, 0.794, '#ac6225')
    for (const j of [-1, 1]) s.box(0.352 * j, 0.406, 0, 0.097, 0.82, 0.824, gold)
    s.box(0, 0.518, 0.415, 0.179, 0.234, 0.05, gold)
    s.rod([-0.526, 0.89, 0], [0.441, 0.89, 0], 0.096, cream)
    s.rod([0, 0.89, 0], [0.097, 0.89, 0], 0.101, red)
  }
}

export function objects(root, w, materials, blob) {
  const { cloth, lit, glow } = materials
  const map = w.map,
    ground = (t) => terrain(map, t.x, t.z)
  const r = seed(w.leg.index + 68)
  const v = w.verb
  const place = (obj, t, h = 0) => obj.position.set(t.x, ground(t) + h, -t.z)
  const at = (t, h = 0) => group(root, t.x, ground(t) + h, -t.z)
  const animate = []
  if (v === 'deer') {
    const g = at(w.target)
    const canvas = document.createElement('canvas')
    canvas.width = 768
    canvas.height = 512
    const b = canvas.getContext('2d')
    b.lineWidth = 17
    b.lineJoin = 'round'
    b.lineCap = 'round'
    b.fillStyle = '#84270b'
    b.strokeStyle = '#932707'
    for (let j = 0; j < 2; j++) {
      b.save()
      b.translate(69 + j * 432, 186 + j * 79)
      b.scale(j ? 0.56 : 1, j ? 0.56 : 1)
      b.beginPath()
      b.ellipse(141, 83, 123, 54, -0.18, 0, TAU)
      b.fill()
      b.beginPath()
      b.ellipse(294, -4, 48, 19, 0.29, 0, TAU)
      b.fill()
      b.stroke(
        new Path2D(
          'M221 60L275 -1L255 57M60 99L14 163L-33 186M71 114L79 171L95 215M225 90L282 110L324 170M205 93L195 145L248 187M278 -14Q258 -83 192 -107M244 -64L243 -119M279 -16Q322 -39 319 -98M315 -57L360 -84M44 58L3 34',
        ),
      )
      b.restore()
    }
    const texture = new T.CanvasTexture(canvas)
    const glyph = new T.Mesh(
      new T.PlaneGeometry(4.18, 2.77),
      new T.MeshBasicMaterial({ map: texture, transparent: true, alphaTest: 0.13, depthWrite: false }),
    )
    glyph.position.set(0, 1.79, 0.354)
    g.add(glyph)
    part(g, lit, (s) => {
      s.rock(0, 1.21, -0.916, 3.18, 2.84, 1.079, '#b57750', r, 9)
      s.box(0, 1.63, -0.053, 4.68, 3.19, 0.716, '#d5915d')
      for (let j = 0; j < 4; j++) {
        s.rock(-2.51 + j * 1.59, 3.31, -0.114, 1.292, 0.927, 0.884, '#af6742', r)
        for (const k of [-1, 1]) s.rock(k * 2.64, 0.45 + j * 0.63, 0.039, 0.919, 0.9, 0.94, '#b37546', r)
      }
      for (let j = 0; j < 16; j++) s.rock((r() - 0.5) * 6, 0.084, 0.65, 0.4, 0.29, 0.399, '#945939', r, 6)
      for (let j of [-1, 1]) {
        s.rod([j * 2.5, 0.166, 1], [j * 3.74, 0.18, 1.23], 0.113, brown)
        s.rod([j * 3.045, 0.22, 0.53], [j * 3.045, 0.15, 1.688], 0.122, brown)
      }
    })
    for (const j of [-1, 1]) {
      const f = fire(g, glow, j * 3.04, 0.213, 1.05)
      const lamp = new T.PointLight('#ff7a18', 6, 4)
      lamp.position.copy(f.position)
      lamp.position.y += 0.66
      g.add(lamp)
      animate.push((t) => {
        f.scale.y = 1.46 + Math.sin(t * 14) * 0.25
        lamp.intensity = 6 + Math.cos(t * 13)
      })
    }
  }
  if (v === 'trail' || v === 'ride') {
    const b = beast(root, cloth, v === 'ride'),
      shadow = blob(root, 1.12)
    animate.push((t) => {
      const p = v === 'ride' ? w.p : w.deer
      place(b.base, p, p.y || 0)
      b.pose(
        p.facing || 0,
        v === 'ride' ? w.motion * 1.31 : t * 10,
        v === 'ride' ? Math.min(1, Math.hypot(p.vx, p.vz) / 4) : w.active ? 1 : 0,
      )
      place(shadow, p, 0.05)
    })
  }
  if (v === 'sail') {
    const boat = part(root, lit, vessel)
    animate.push((t) => {
      place(boat, w.p, 0.053 + Math.sin(t * 2) * 0.048)
      boat.rotation.y = -w.p.facing
      boat.rotation.z = 0.039 * Math.sin(t * 3)
    })
  }
  if (v === 'talk' || v === 'give') {
    const t = w.leg.point,
      npc = traveller(root, cloth, null, (w.leg.index + w.map.id) % 5)
    place(npc.base, t)
    place(blob(root, 0.65), t, 0.043)
    animate.push((time) => npc.pose(time, Math.atan2(w.p.x - t.x, w.p.z - t.z)))
  }
  if (v === 'take' || v === 'dig') {
    const t = w.leg.point,
      o = part(at(t), lit, (s) => item(s, v, r))
    if (v === 'dig') animate.push(() => o.scale.setScalar(Math.max(0.03, w.stone / 5)))
  }
  for (const t of w.leg.rocks || [])
    part(at(t), lit, (s) => s.rock(0, 0.044, 0, 1.21, 1.07, 1.2, '#65524d', r))
  if (v === 'recover') {
    animate.push(exhibits(root, w, lit))
    part(at(w.leg.point), lit, (s) => item(s, 'gate', r))
  }
  if (v === 'guard') {
    const p = at(w.ward)
    part(p, lit, (s) => item(s, 'ward', r))
    halo(p, '#63faff', 2.7, 0.953).position.y = 0.21
    const b = part(p, glow, (s) => s.orb(0, 0, 0, 0.31, 0.45, 0.31, '#5deffc'), 0, 2.27, 0)
    animate.push((t) => {
      b.position.y = 2.27 + Math.sin(t * 4) * 0.18
    })
  }
  w.points.forEach((p, i) => {
    if (p.kind === 'display') return
    const g = at(p)
    if (p.kind === 'walker') {
      const npc = traveller(root, cloth, null, (w.map.id + i) % 5)
      const shadow = blob(root, 0.59)
      animate.push((t) => {
        const f = w.followers[i] || p
        place(npc.base, f)
        place(shadow, f, 0.061)
        npc.pose(t, f.facing ?? Math.PI, t * 11, f.speed || 0)
      })
      return
    }
    if (p.kind === 'watch') {
      const watcher = shade(root, cloth)
      const cone = halo(g, '#ff281b', 7.6, 0, 1.415)
      cone.material.opacity = 0.44
      cone.position.y = 0.205
      animate.push((t) => {
        place(g, p)
        place(watcher.base, p)
        watcher.pose(t, p)
        cone.visible = !p.blind
        g.rotation.y = Math.PI - p.facing
      })
      return
    }
    const shape = part(g, lit, (s) => item(s, p.kind, r, i))
    if (v === 'flow') {
      const disk = part(
        g,
        lit,
        (s) => {
          for (let i = 0; i < 16; i++) {
            const a = (i * TAU) / 16,
              b = a + TAU / 16
            s.rod(
              [0.642 * Math.cos(a), 0.642 * Math.sin(a), 0],
              [0.642 * Math.cos(b), 0.642 * Math.sin(b), 0],
              0.063,
              gold,
            )
          }
          for (let j of [-1, 1]) s.rod([0, -0.46, 0], [0.32 * j, -0.082, 0], 0.065, cream)
          s.rod([0, -0.46, 0], [0, 0.5, 0], 0.064, cream)
        },
        0,
        0.892,
        0.563,
      )
      const water = part(g, materials.water, (s) => s.box(0, 0.114, 2, 1.65, 0.249, 4, teal))
      animate.push(() => {
        disk.rotation.z += ((p.turns * Math.PI) / 2 - disk.rotation.z) * 0.17
        water.visible = !p.turns
      })
    } else if (v === 'light') {
      const f = fire(g, glow, 0, 1.206, 0)
      animate.push((t) => {
        f.visible = w.count > i
        f.scale.y = 0.98 + Math.sin(t * 13) * 0.24
      })
    } else if (v === 'scan') {
      const trace = halo(g, '#9bffef', 1.4, 0.947)
      trace.position.y = 0.105
      animate.push((t) => {
        g.visible = w.count === i
        shape.visible = !!p.revealed
        trace.visible = distance(p, w.p) < w.range
        trace.scale.setScalar(0.28 + (t % 1))
        trace.material.opacity = 1 - (t % 1)
      })
    } else if (v === 'signal' || v === 'trail')
      animate.push(() => {
        g.visible = i >= w.count
      })
  })
  const shades = new Map()
  if (battle(v) || v === 'recover')
    animate.push((t) => {
      for (const e of w.enemies) {
        if (!shades.has(e)) {
          const obj = shade(root, cloth, e.boss),
            shadow = blob(root, e.boss ? 1.53 : 0.94)
          const warning = group(root)
          halo(warning, '#ff5433', 1, 0.956)
          const center = halo(warning, '#ff1e1e', 1, 0)
          center.material.opacity = 0.51
          const bar = group(root)
          const track = part(bar, glow, (s) => s.box(0, 0, 0, 1.31, 0.094, 0.01, '#250f19'))
          const hp = part(bar, glow, (s) => s.box(0.64, 0, 0.009, 1.28, 0.055, 0.02, '#ff542a'), -0.64, 0, 0)
          shades.set(e, { obj, shadow, warning, center, bar, hp })
        }
        const { obj, shadow, warning, center, bar, hp } = shades.get(e)
        obj.base.visible = shadow.visible = bar.visible = e.hp > 0
        warning.visible = e.charge > 0 && e.hp > 0
        if (e.hp <= 0) continue
        place(obj.base, e)
        place(shadow, e, 0.056)
        place(bar, e, e.boss ? 4 : 2.57)
        hp.scale.x = e.hp / e.max
        obj.pose(t, e)
        if (warning.visible) {
          place(warning, e.aim, 0.14)
          warning.scale.setScalar(e.radius)
          center.scale.setScalar(1 - e.charge / e.length)
        }
      }
    })
  return (t) => {
    for (const fn of animate) fn(t)
  }
}
