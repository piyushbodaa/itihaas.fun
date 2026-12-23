import { part, group, TAU, tint } from './sculpt.js'
import { seed, terrain } from './expedition.js'

const gold = '#ffc24e',
  clay = '#ba5429',
  red = '#b41f19',
  paper = '#f6d89e',
  teal = '#1ea6a3',
  wood = '#643521',
  ink = '#272233'
function model(s, k) {
  const r = seed(150)
  const lines = (x, y, z, n, l) => {
    for (let j = 0; j < n; j++)
      for (let i = 0; i < 4; i++)
        s.box(x + l * i * 0.25, y - j * 0.053, z, l * (0.127 + r() * 0.097), 0.018, 0.01, ink)
  }
  if (['book', 'paper', 'map', 'tablet', 'press'].includes(k)) {
    const hard = k === 'tablet' || k === 'press'
    const c = k === 'tablet' ? '#da874c' : hard ? wood : paper
    s.box(0, 0.512, 0, 0.85, 1.02, hard ? 0.221 : 0.062, c)
    if (k === 'map') {
      for (let j = 0; j < 11; j++)
        s.orb((r() - 0.5) * 0.53, 0.17 + r() * 0.69, 0.04, 0.123, 0.11, 0.021, '#869d4c', 6)
      s.pipe(
        [
          [-0.09, 0.953, 0.07],
          [0.19, 0.771, 0.072],
          [-0.055, 0.494, 0.07],
          [-0.023, 0.29, 0.068],
          [-0.294, 0.08, 0.069],
        ],
        0.032,
        teal,
      )
    } else if (k === 'press') {
      for (let j = -4; j <= 4; j++)
        for (let a = -3; a <= 3; a++)
          s.box(a * 0.102, 0.514 + j * 0.094, 0.134, 0.067, 0.063, 0.072, r() > 0.4 ? gold : ink)
    } else lines(-0.348, 0.862, hard ? 0.119 : 0.033, 13, 0.722)
    if (k === 'book') for (let a of [0, 1]) s.rod([-0.477, a, 0.03], [0.477, a, 0.03], 0.084, paper)
    if (k === 'paper') s.orb(0.18, 0.099, 0.047, 0.092, 0.082, 0.017, red)
  } else if (['tool', 'brick', 'seal', 'salt', 'coin'].includes(k)) {
    if (k === 'tool')
      s.profile(
        0,
        0,
        0,
        [
          [0, 0],
          [0.09, 0.27, 0.16],
          [0.33, 0.373, 0.195],
          [0.62, 0.219, 0.146, 0.047],
          [1.05, 0.016, 0.025, 0.101],
        ],
        '#56606a',
        7,
      )
    if (k === 'salt')
      for (let i = 0; i < 10; i++)
        s.rock(r() - 0.5, 0.23, r() - 0.5, 0.223, 0.36 * r() + 0.23, 0.23, '#f7ffff', r)
    if (k === 'brick')
      for (let j = 0; j < 3; j++) s.box(0.04 * j, j * 0.237 + 0.119, 0, 0.93, 0.226, 0.449, clay)
    if (k === 'seal' || k === 'coin') {
      const c = k === 'seal' ? clay : '#f5be51'
      s.rod([0, 0.437, -0.068], [0, 0.437, 0.068], 0.438, c, 0.438, k === 'seal' ? 6 : 22)
      s.orb(0, 0.438, 0.082, 0.24, 0.282, 0.027, tint(c, 0.54))
      for (let i = 0; i < 12; i++)
        s.orb(
          Math.cos((i * TAU) / 12) * 0.35,
          0.437 + Math.sin((i * TAU) / 12) * 0.35,
          0.082,
          0.034,
          0.034,
          0.018,
          tint(c, 0.45),
          5,
        )
      s.rod([0, 0.337, 0.12], [0, 0.617, 0.12], 0.024, paper)
      s.rod([-0.115, 0.456, 0.12], [0.115, 0.456, 0.12], 0.024, paper)
    }
  } else if (k === 'saddle') {
    s.rod([-0.363, 0.57, 0], [-0.427, 0.94, 0], 0.148, wood)
    s.orb(0, 0.42, 0, 0.55, 0.226, 0.34, wood)
    s.box(0, 0.23, 0, 1, 0.19, 0.81, red)
    s.box(0, 0.19, 0.424, 0.651, 0.097, 0.21, gold)
  } else if (['jar', 'bell', 'lamp', 'column'].includes(k)) {
    if (k === 'jar') {
      s.profile(
        0,
        0,
        0,
        [
          [0, 0.087],
          [0.28, 0.208],
          [0.64, 0.342],
          [0.82, 0.286],
          [0.91, 0.149],
          [1.15, 0.13],
          [1.18, 0.19],
        ],
        clay,
        14,
      )
      for (let a of [-1, 1])
        s.pipe(
          [
            [a * 0.11, 1.07, 0],
            [a * 0.333, 1.015, 0],
            [a * 0.28, 0.742, 0],
          ],
          0.039,
          clay,
        )
      s.rod([0, 0.721, 0], [0, 0.771, 0], 0.343, paper)
    } else if (k === 'bell') {
      s.profile(
        0,
        0,
        0,
        [
          [0.084, 0.521],
          [0.221, 0.445],
          [0.37, 0.294],
          [0.783, 0.248],
          [0.904, 0.08],
        ],
        gold,
      )
      s.rod([0, 0.087, 0], [0, 1.04, 0], 0.047, wood)
    } else if (k === 'column') {
      s.rod([0, 0, 0], [0, 1.26, 0], 0.181, paper, 0.141, 12)
      for (let a of [0, 1]) s.rod([0, a * 1.1, 0], [0, a * 1.1 + 0.125, 0], 0.26, gold)
      lines(-0.144, 0.834, 0.185, 6, 0.302)
    } else {
      s.profile(
        0,
        0,
        0,
        [
          [0, 0.192],
          [0.22, 0.063],
          [0.441, 0.093],
          [0.58, 0.358],
        ],
        gold,
      )
      s.orb(0, 0.677, 0, 0.128, 0.254, 0.127, '#ff7920')
      s.orb(0, 0.702, 0.078, 0.092, 0.183, 0.094, '#fff14f')
    }
  } else if (k === 'banner' || k === 'cloth') {
    if (k === 'banner') {
      s.rod([-0.471, 0, 0], [-0.471, 1.365, 0], 0.032, wood)
      for (let j = 0; j < 3; j++)
        s.box(-0.294 + j * 0.337, 0.929, 0, 0.337, 0.666, 0.06, ['#163b8a', '#fffadd', red][j])
    } else
      for (let j = 0; j < 4; j++) {
        s.box(0, 0.09 + 0.171 * j, 0, 0.98, 0.165, 0.679, j % 2 ? teal : red)
        for (let a of [-1, 1]) s.box(a * 0.34, 0.096 + 0.171 * j, 0, 0.034, 0.168, 0.696, gold)
      }
  } else if (k === 'boat') {
    s.profile(
      0,
      0,
      0,
      [
        [0, 0.31, 0.12],
        [0.36, 0.77, 0.349],
      ],
      wood,
    )
    s.rod([0, 0.21, 0], [0, 1.16, 0], 0.036, wood)
    s.tri([0, 1.149, 0], [0, 0.425, 0], [-0.595, 0.425, 0], paper)
    s.tri([0.061, 1, 0], [0.498, 0.504, 0], [0.061, 0.458, 0], red)
  } else if (k === 'wheel' || k === 'bead') {
    for (let i = 0; i < 18; i++) {
      const a = (TAU * i) / 18,
        p = (a) => [Math.cos(a) * 0.456, 0.54 + Math.sin(a) * 0.483, 0]
      if (k === 'bead') s.orb(...p(a), 0.088, 0.092, 0.073, i % 4 ? '#e84618' : gold)
      else {
        s.rod(p(a), p(a + TAU / 18), 0.062, wood)
        if (i % 2) s.rod([0, 0.54, 0], p(a), 0.022, wood)
      }
    }
  } else {
    s.profile(
      0,
      0,
      0,
      [
        [0, 0.219],
        [0.267, 0.478],
        [0.377, 0.513],
        [0.38, 0],
      ],
      k === 'ink' ? ink : clay,
    )
    if (k === 'ink' || k === 'brush' || k === 'string') {
      for (let i = 0; i < (k === 'brush' ? 4 : 1); i++) {
        const pos = (i - 1) * 0.17
        s.rod([0, 0.344, 0], [pos, 1.1, 0], 0.035, gold)
        s.orb(pos, 1.1, 0, 0.058, 0.123, 0.066, i % 2 ? teal : ink)
      }
      if (k === 'string') s.orb(0, 0.523, 0, 0.354, 0.291, 0.301, paper)
    } else if (k !== 'bowl')
      for (let i = 0; i < 28; i++) {
        const a = r() * TAU,
          u = r() * 0.4
        s.orb(
          Math.sin(a) * u,
          0.606 - u * 0.47,
          Math.cos(a) * u,
          0.083,
          0.052,
          0.096,
          k === 'seed' ? ink : gold,
          5,
        )
      }
  }
}
export function exhibits(root, w, m) {
  const pos = (t) => group(root, t.x, terrain(w.map, t.x, t.z), -t.z)
  const r = seed(w.map.id)
  const items = w.points.map((t) => {
    const g = pos(t)
    part(g, m, (s) => {
      s.box(0, 0.443, 0, 1.246, 0.894, 1.23, wood)
      s.box(0, 0.867, 0, 1.45, 0.12, 1.45, gold)
      s.box(0, 0.93, 0, 1.354, 0.085, 1.35, teal)
      for (const a of [-1, 1]) s.box(a * 0.469, 0.381, 0.629, 0.065, 0.77, 0.043, gold)
    })
    return part(g, m, (s) => model(s, t.model), 0, 1.17, 0)
  })
  for (const block of w.leg.blocks)
    part(pos(block), m, (s) => {
      s.rock(0, 0.76, 0, 1.235, 1.46, 1.226, '#955b45', r)
      s.rock(0, 1.597, -0.06, 1.252, 0.921, 1.293, '#a77554', r)
    })
  return (time) =>
    items.forEach((n, i) => {
      n.visible = !w.points[i].rejected && !(w.claimed && w.points[i].model === w.leg.correct)
      n.rotation.y = Math.sin(time + i) * 0.62
      n.position.y = 1.17 + 0.09 * Math.cos(time * 2 + i)
    })
}
