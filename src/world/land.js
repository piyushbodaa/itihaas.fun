import * as T from 'three'
import { Sculpt, TAU, mix, tint, group, part } from './sculpt.js'
import { seed, center, terrain, clamp } from './expedition.js'

const clay = '#b36038',
  plaster = '#ffc87d',
  limestone = '#f1d3a3',
  wood = '#643424',
  red = '#dc4222',
  brass = '#f1ab3b',
  charcoal = '#322430'
const flag = ['#a52a28', '#00827f', '#e67317', '#ebb849', '#faf0c8']
const paving = ['city', 'palace', 'town', 'dome', 'hall', 'west', 'temple', 'cloister', 'brick', 'fort']
const gardens = ['forest', 'wild', 'cloister', 'temple', 'ruins', 'field', 'steppe']

function tree(s, x, y, z, h, r, pink = false) {
  const stem = '#593224',
    c = pink ? '#c6463b' : r() < 0.5 ? '#49712d' : '#7d9727'
  const v = (a, b, d) => [x + h * a, y + h * b, z + h * d]
  const tilt = (r() - 0.5) * 0.23
  s.rod(v(0, -0.095, 0), v(tilt, 0.44, 0.03), h * 0.054, stem, h * 0.037)
  for (let i = 0; i < 5; i++) {
    const u = (TAU * i) / 5,
      a = Math.sin(u),
      b = Math.cos(u)
    s.rod(v(0, 0.15, 0), v(0.148 * a, -0.044, 0.148 * b), h * 0.034, stem, h * 0.019, 4)
    const tip = v(tilt + a * 0.231, 0.704 + r() * 0.1, 0.204 * b)
    s.rod(v(tilt, 0.421, 0.03), v(tilt + 0.164 * a, 0.536, 0.143 * b), h * 0.032, stem, h * 0.023)
    s.rod(v(tilt + 0.164 * a, 0.536, 0.143 * b), tip, h * 0.024, stem, h * 0.009)
    s.rock(...tip, h * 0.232, h * 0.178, h * 0.229, tint(c, 0.54 + r() * 0.46), r, 6)
    for (let j = 0; j < 3; j++)
      s.rock(
        tip[0] + h * (r() - 0.5) * 0.32,
        tip[1] + h * 0.084,
        tip[2] + h * (r() - 0.5) * 0.256,
        h * 0.14,
        h * 0.131,
        h * 0.149,
        tint(c, 0.93 + r() * 0.7),
        r,
        5,
      )
  }
  s.rock(...v(tilt, 0.902, 0), h * 0.335, h * 0.226, h * 0.342, tint(c, 1.34), r)
}
function palm(s, x, y, z, h, r) {
  const a = r() - 0.5
  s.rod([x, y - 0.5, z], [x + a, y + h * 0.59, z], 0.22, wood, 0.143)
  s.rod([x + a, y + h * 0.59, z], [x + a * 2, y + h, z], 0.15, '#9c6334', 0.119)
  const p = [x + a * 2, y + h, z]
  for (let i = 0; i < 13; i++) {
    const u = (TAU * i) / 13
    const to = (d, v, w) => [
      p[0] + d * Math.cos(u) + w * Math.sin(u),
      p[1] + v,
      p[2] + d * Math.sin(u) - w * Math.cos(u),
    ]
    const f = i % 2 ? 0 : 0.83
    const l = to(1, 0.29 + f, -0.37),
      q = to(1, 0.29 + f, 0.37),
      t = to(2.61, -0.89 + f * 1.5, 0),
      c = to(1.22, 0.63 + f, 0)
    for (const k of [l, q]) {
      s.tri(p, k, c, '#315932', '#708825', '#98ac2f')
      s.tri(k, c, t, '#698834', '#86a13c', '#345f3c')
    }
  }
}
function pennant(s, x, y, z, h, c, side) {
  s.rod([x, y, z], [x, y + h, z], 0.057, wood, 0.034)
  s.orb(x, y + h + 0.045, z, 0.087, 0.116, 0.087, brass, 6)
  const p = (u, v, d) => [x + side * u, y + h - v, z + d]
  s.quad(p(0, 0.035, 0), p(0.68, 0.098, -0.166), p(0.75, 0.69, -0.166), p(0, 0.84, 0), c)
  s.tri(p(0.68, 0.098, -0.166), p(1.68, 0.234, 0.081), p(0.75, 0.69, -0.166), c, tint(c, 1.2), c)
  s.rod(p(0, 0.8, 0), p(0.73, 0.66, -0.16), 0.022, brass)
}
function stair(s, x, y, z, w, d, n, k, height = 0.21) {
  for (let i = 0; i < n; i++)
    s.box(x, y + height * (0.5 + i), z, w - i * 0.28, height, d - i * 0.28, i % 2 ? tint(k, 0.81) : k)
}
function dome(s, x, y, z, r, c) {
  s.profile(
    x,
    y,
    z,
    [
      [0, r * 1.15],
      [0.14 * r, r * 1.19],
      [0.18 * r, r],
      [0.46 * r, r],
      [0.786 * r, 0.88 * r],
      [1.073 * r, 0.6 * r],
      [1.311 * r, 0.29 * r],
      [1.56 * r, 0.054 * r],
    ],
    c,
    14,
  )
  s.rod([x, y + 1.36 * r, z], [x, y + 1.97 * r, z], 0.085, brass, 0.023)
  s.orb(x, y + 1.62 * r, z, 0.12, 0.164, 0.12, brass)
}
function arch(s, x, y, z, w, h, k) {
  const edge = (x) => [x[0], x[1], z]
  for (let i = 0; i < 10; i++) {
    const p = (i) => [x + w * Math.cos((i * Math.PI) / 10), y + h + w * Math.sin((i * Math.PI) / 10), z]
    const a = p(i),
      b = p(i + 1)
    s.tri([x, y + h, z], a, b, charcoal)
    s.rod(a, b, 0.12, k, 0.12, 5)
  }
  s.quad(edge([x - w, y]), edge([x + w, y]), edge([x + w, y + h]), edge([x - w, y + h]), charcoal)
  for (const d of [-1, 1]) s.rod([x + d * w, y, z], [x + d * w, y + h, z], 0.12, k)
}
function structure(s, type, x, y, z, size, r, side) {
  const w = size,
    h = size * (0.63 + r() * 0.39),
    d = size * 0.91,
    front = z + d / 2 + 0.019
  const c =
    type === 'brick'
      ? '#c37547'
      : type === 'fort'
        ? '#9e6043'
        : type === 'dome'
          ? '#be6345'
          : type === 'west'
            ? '#e3bc8e'
            : r() > 0.42
              ? '#f0b975'
              : '#c58150'
  if (type === 'temple' || type === 'ruins' || type === 'cloister') {
    const k = type === 'ruins' ? '#cf9565' : '#e8b87f'
    stair(s, x, y - 0.26, z, w + 1, d + 1, 4, k)
    for (const e of [1, -1])
      for (const f of [-1, 1, 0]) {
        const u = x + e * w * 0.39,
          v = z + f * d * 0.37
        s.box(u, y + 1.86, v, 0.43, 2.8, 0.43, k)
        for (const m of [0.68, 1, 2.68, 2.98]) s.box(u, y + m, v, 0.631, 0.19, 0.63, m === 1 ? clay : k)
      }
    s.box(x, y + 3.3, z, w + 0.7, 0.51, d + 0.58, k)
    if (type === 'ruins' && r() < 0.47) return
    if (type === 'cloister') {
      s.orb(x, y + 3.62, z, w * 0.455, w * 0.448, w * 0.455, '#e7aa64', 14)
      s.box(x, y + 3.7 + w * 0.42, z, 1.12, 0.48, 1.12, limestone)
      s.rod([x, y + 3.7 + w * 0.41, z], [x, y + 3.7 + w * 0.42 + 1.45, z], 0.056, wood)
      for (let i = 0; i < 3; i++)
        s.rod(
          [x, y + 4.17 + w * 0.42 + i * 0.329, z],
          [x, y + 4.29 + w * 0.42 + i * 0.329, z],
          0.626 - i * 0.11,
          brass,
        )
    } else {
      const n = 6 + Math.floor(r() * 6)
      for (let i = 0; i < n; i++) {
        const u = w * (1 - (i / n) * 0.82),
          b = y + 3.68 + 0.68 * i
        s.box(x, b, z, u, 0.69, u * 0.87, k)
        s.box(x, b - 0.215, z, u + 0.33, 0.16, u * 0.87 + 0.34, tint(k, 0.78))
        for (const e of [-0.3, 0, 0.3]) s.box(x + e * u, b + 0.06, z + u * 0.44, 0.35, 0.42, 0.26, k)
      }
      dome(s, x, y + 3.43 + 0.68 * n, z, 0.678, brass)
    }
    return
  }
  s.box(x, y + h * 0.5 - 0.85, z, w, h + 1.7, d, c)
  const high = type === 'fort' || type === 'dome' || type === 'palace' || type === 'hall'
  if (type === 'brick') {
    s.box(x, y + h + 0.21, z, w + 0.04, 0.427, d + 0.05, c)
    for (let i = 0; i < h * 3; i++) {
      const j = y + i * 0.329
      s.box(x, j, front, w, 0.021, 0.025, '#935133')
      s.box(x - side * w * 0.5, j, z, 0.013, 0.032, d, '#935133')
    }
    for (let i = 0; i < 4; i++)
      s.box(x + (i - 1.5) * w * 0.207, y + h * 0.69, front, 0.329, 0.41, 0.084, charcoal)
    s.box(x, y + 1.063, front, 0.87, 2.1, 0.087, wood)
    s.box(x - side * (w * 0.5 + 0.012), y + 1.063, z, 0.047, 2.1, 1.1, wood)
    s.box(x - side * w * 0.5, y + 2.2, z, 0.78, 0.16, 1.55, wood)
    return
  }
  s.box(x, y + h, z, w + 0.45, 0.266, d + 0.463, tint(c, 0.82))
  s.box(x, y + 0.5, z, w + 0.22, 0.33, d + 0.23, tint(c, 0.63))
  if (type === 'fort') {
    for (let j = 0; j < 5; j++)
      for (const v of [1, -1]) {
        s.box(x + (j - 2) * w * 0.208, y + h + 0.339, z + v * d * 0.45, w * 0.119, 0.7, 0.51, c)
        s.box(x + w * v * 0.45, y + h + 0.339, z + (j - 2) * d * 0.208, 0.51, 0.7, d * 0.119, c)
      }
    s.profile(
      x - side * w * 0.35,
      y,
      front,
      [
        [-1, w * 0.237],
        [h + 1, w * 0.216],
        [h + 1.3, w * 0.27],
        [h + 1.97, w * 0.27],
        [h + 1.98, 0],
      ],
      c,
    )
    pennant(s, x - side * w * 0.35, y + h + 1.98, front, 2.24, red, -side)
  } else if (high) {
    for (let j = -1; j <= 1; j++) arch(s, x + j * w * 0.287, y + 0.67, front, w * 0.102, h * 0.53, limestone)
    if (type === 'hall') {
      for (let j = -2; j <= 2; j++)
        s.rod(
          [x + w * 0.213 * j, y, front + 0.26],
          [x + w * 0.213 * j, y + h, front + 0.26],
          0.198,
          limestone,
        )
      s.box(x, y + h + 0.24, z, w + 0.54, 0.31, d + 1.2, limestone)
    }
    dome(s, x, y + h + 0.2, z, w * 0.305, type === 'palace' ? clay : limestone)
    for (const a of [-1, 1]) dome(s, x + a * w * 0.411, y + h + 0.1, front - 0.68, w * 0.104, limestone)
  } else {
    s.box(x, y + 1.1, front, 1.1, 2.24, 0.052, wood)
    s.box(x - side * w * 0.5, y + 1.1, z, 0.107, 2.2, 1.09, wood)
    for (const j of [-1, 1]) {
      s.box(x + j * w * 0.282, y + h * 0.643, front, 0.74, 1.03, 0.16, wood)
      s.box(x + j * w * 0.282, y + h * 0.643, front + 0.06, 0.538, 0.829, 0.061, '#ffb53d')
      s.box(x + j * w * 0.282, y + h * 0.643, front + 0.117, 0.057, 0.828, 0.08, wood)
      const sideX = x - side * (w * 0.5 + 0.04)
      s.box(sideX, y + h * 0.685, z + j * d * 0.235, 0.17, 1.23, 0.887, wood)
      s.box(sideX - side * 0.06, y + h * 0.685, z + j * d * 0.235, 0.09, 1.08, 0.718, '#414044')
      s.box(sideX - side * 0.12, y + h * 0.685, z + j * d * 0.235, 0.13, 1.08, 0.062, wood)
    }
    if (type === 'west' || type === 'city') {
      const a = w * 0.567,
        b = d * 0.561
      for (const e of [-1, 1]) {
        s.quad(
          [x + e * a, y + h, z + b],
          [x + e * a, y + h, z - b],
          [x, y + h + 2, z - b],
          [x, y + h + 2, z + b],
          clay,
        )
        s.tri([x - a, y + h, z + b * e], [x + a, y + h, z + b * e], [x, y + h + 2, z + b * e], c)
      }
      s.box(x - w * 0.24, y + h + 1.24, z, 0.59, 2.25, 0.68, clay)
    } else {
      const p = x - side * (w / 2),
        q = p - side * 2
      for (const j of [-1, 1]) s.rod([q, y - 0.2, z + j * 1.68], [q, y + 2.42, z + j * 1.68], 0.068, wood)
      const cloth = flag[Math.floor(r() * 4)]
      for (let j = 0; j < 6; j++) {
        const a = z - 1.8 + j * 0.6,
          b = a + 0.6
        s.quad([p, y + 3, a], [p, y + 3, b], [q, y + 2.42, b], [q, y + 2.42, a], j % 2 ? cloth : limestone)
        s.tri([q, y + 2.42, b], [q, y + 2.42, a], [q, y + 2.126, a + 0.3], j % 2 ? cloth : limestone)
      }
      s.box(q + side * 0.511, y + 0.53, z, 0.87, 0.9, 3.452, wood)
      for (let i = -3; i <= 3; i++)
        s.orb(q + side * 0.51, y + 1.02, z + i * 0.474, 0.213, 0.23, 0.219, i % 2 ? red : brass, 6)
    }
  }
}
function gate(s, type, x, y, z) {
  const k = type === 'fort' ? '#ae6a42' : limestone
  for (let i of [-1, 1]) {
    const u = x + i * 9.54
    s.box(u, y + 2.42, z, 1.2, 6.8, 1.3, k)
    for (let h of [0.29, 0.68, 4.34, 5.38]) s.box(u, y + h, z, 1.64, 0.23, 1.64, clay)
    s.box(u, y + 5.41, z, 2.6, 0.74, 1.5, k)
    s.rod([u, y + 4.14, z], [u - i * 2.38, y + 6.01, z], 0.336, k)
    pennant(s, u, y + 6.49, z, 2.47, red, -i)
  }
  s.box(x, y + 6.08, z, 21, 0.86, 1.89, k)
  s.box(x, y + 6.55, z, 21.37, 0.167, 2.22, clay)
  if (type === 'fort') {
    for (let j = -8; j <= 8; j++) s.box(x + j * 1.06, y + 7, z, 0.55, 0.93, 1.31, k)
  } else {
    for (let j = -8; j <= 8; j++) s.box(x + j * 1.04, y + 6.09, z + 0.91, 0.48, 0.48, 0.171, brass)
    dome(s, x, y + 6.6, z, 1.97, k)
  }
}
function reeds(s, x, y, z, h, r, c) {
  for (let i = 0; i < 5; i++) {
    const m = r() * TAU,
      f = 0.12 + h * r()
    const u = Math.cos(m),
      v = Math.sin(m),
      w = 0.052 + h * 0.095
    s.tri(
      [x + u * w, y, z - v * w],
      [x - u * w, y, z + v * w],
      [x + f * v * 0.71, y + f, z + f * u * 0.8],
      tint(c, 0.46),
      tint(c, 0.8),
      tint(c, 1.58),
    )
  }
}
function patch(scene, materials, map, from, to, r, scenery, region) {
  const ground = new Sculpt(),
    build = new Sculpt(),
    herbs = new Sculpt()
  const id = map.id,
    type = region.scene,
    paved = paving.includes(type),
    lush = gardens.includes(type)
  const turf =
    type === 'steppe' ? '#b0a450' : type === 'wild' ? '#99a147' : type === 'forest' ? '#689345' : '#9a9a4b'
  const trail = type === 'brick' ? '#cb9060' : paved ? '#d3aa83' : '#d5a169'
  const field = type === 'field'
  const h = (x, z) => terrain(map, x, z)
  const vertex = (j, z) => {
    const x = center(id, z) + j + Math.sin(z * 2.7 + j * 3.9) * 0.16
    const side = clamp((Math.abs(j) - 3.4 + Math.cos(j + z * 0.68) * 0.48) / 2.8, 0, 1)
    const color = mix(trail, paved ? '#967451' : turf, side)
    const light = 0.935 + 0.087 * Math.sin(j * 5 + z * 8) + 0.05 * Math.sin(j * 0.7 + z * 0.4) - 0.164 * side
    return [[x, h(x, z) - 0.024, -z], tint(color, light)]
  }
  for (let i = from; i < to; i++) {
    for (let j = -17; j < 17; j++) {
      const [a, ca] = vertex(j, i),
        [b, cb] = vertex(j + 1, i),
        [c, cc] = vertex(j + 1, i + 1),
        [d, cd] = vertex(j, i + 1)
      ground.quad(a, b, c, d, ca, cb, cc, cd)
    }
    const water = map.rivers.find((a) => i >= a.waterStart && i < a.waterEnd)
    if (water) {
      for (let side of [-1, 1]) {
        build.rock(center(id, i) + side * 10.4, water.y + 0.04, -i, 1.21, 0.67, 1.4, '#826349', r, 5)
      }
      continue
    }
    if (map.id === 3 && type === 'brick') {
      for (const a of [-1, 1]) {
        const u = center(id, i) + a * 5.79,
          b = h(u, i)
        ground.box(u, b + 0.014, -i, 1.26, 0.028, 1.2, '#489197')
        for (const j of [-1, 1]) ground.box(u + 0.71 * j, b + 0.073, -i, 0.18, 0.146, 1.12, clay)
      }
    }
    for (let j = 0; j < (paved ? 7 : 3); j++) {
      const x = center(id, i) + (r() - 0.5) * 9,
        z = i + r(),
        w = r() * (paved ? 0.56 : 0.31) + 0.045
      const y = h(x, z)
      const k = tint(trail, 0.62 + r() * 0.67)
      if (paved) ground.box(x, y - 0.045, -z, w * 1.58, 0.109, w, k)
      else ground.rock(x, y - 0.027, -z, w, 0.064, w * 0.76, k, r, 4)
    }
    for (let j = 0; j < (paved ? 9 : 39); j++) {
      const z = i + r(),
        d = 2.09 + Math.pow(r(), 0.61) * 10.2
      const x = center(id, z) + d * (j % 2 ? 1 : -1)
      const y = h(x, z)
      const size = (r() * 0.63 + 0.12) * clamp((d - 2) / 4, 0.22, 1)
      let k = field && d > 6 ? '#ecac36' : r() < 0.65 ? turf : '#cca23b'
      reeds(herbs, x, y - 0.038, -z, size, r, k)
      if (r() < 0.083 && d > 4) {
        const b = y + size * 0.829
        herbs.rod([x, y, -z], [x, b, -z], 0.014, '#627631', 0.011, 4)
        herbs.orb(x, b, -z, 0.089, 0.079, 0.079, j % 3 ? '#ffda58' : '#ff7044', 4)
      }
    }
    for (const side of [-1, 1]) {
      const x = center(id, i) + side * (7.86 + r() * 3.3),
        y = h(x, i)
      if (r() < 0.4)
        build.rock(x, y - 0.079, -i, 0.25 + r() * 0.7, 0.12 + r() * 0.49, 0.23 + r() * 0.6, '#86614e', r, 5)
      if (!paved && r() < 0.38)
        build.rock(x, y + 0.034, -i, 1.14, r() * 0.922 + 0.41, 1.11, tint(turf, 0.42 + r() * 0.3), r, 6)
    }
  }
  for (let i = from; i < to; i++)
    for (const side of [-1, 1]) {
      const x = center(id, i),
        alt = side < 0 ? 0 : 4
      const pos = x + side * (10.9 + r() * 2.31),
        y = h(pos, i)
      if ((i + alt) % 8 === 0) {
        if (paved) structure(build, type, x + side * 14.3, y - 0.45, -i, 5.6 + r() * 2.1, r, side)
        else if (type === 'wild' || type === 'ruins') {
          for (let j = 0; j < 3; j++)
            build.rock(
              pos + side * j * 1.95,
              y - 0.63,
              -i + r() * 3,
              2.4 + j,
              1.05 + r() * (3 + j * 2.8),
              3.6,
              '#ae704e',
              r,
            )
        } else if (field || type === 'steppe') {
          const k = field ? '#b8782b' : '#e1b880'
          build.profile(
            pos,
            y,
            -i,
            [
              [-0.35, 1.88],
              [1.95, 1.88],
              [1.96, 2.226],
              [3.51, 0.44],
              [3.58, 0],
            ],
            k,
            12,
          )
          build.box(pos, y + 1, -i + 1.84, 0.84, 2, 0.12, wood)
        }
      }
      if ((i + alt) % 6 === 0 && r() < (lush || type === 'port' ? 0.94 : 0.49)) {
        const u = x + side * (9.7 + r() * 2.17)
        if (type === 'port') palm(build, u, y, -i, 5 + r() * 5, r)
        else if (type !== 'steppe' && type !== 'brick') tree(build, u, y, -i, 4.8 + r() * 6.7, r, r() < 0.23)
      }
      if ((i + alt) % 9 === 0) {
        const c = type === 'steppe' ? '#a6a561' : lush ? '#43593b' : '#a86746'
        build.rock(x + side * 22, y - 1, -i, 9, r() * 9 + 5, 9, c, r)
        if (paved) structure(build, type, x + side * 22, y + 2, -i, 9 + r() * 5, r, side)
        if (lush && type !== 'steppe') tree(build, x + side * 17.4, y + 2, -i, 10 + r() * 5, r)
      }
      if (i % 14 === 0 && paved)
        pennant(build, x + side * 8.74, h(x, i), -i, 3.43, flag[Math.floor(r() * flag.length)], -side)
      if (i % 18 === 0 && type === 'town' && side === 1) {
        for (let j = -11; j < 11; j++) {
          const a = x + j * 0.87,
            y1 = y + 4.9 + j * j * 0.012
          build.rod([a, y1, -i], [a + 0.87, y1 + (2 * j + 1) * 0.012, -i], 0.026, wood, 0.026, 4)
          build.tri(
            [a, y1, -i],
            [a + 0.863, y1 + (2 * j + 1) * 0.012, -i],
            [a + 0.526, y1 - 0.6, -i],
            flag[Math.floor(r() * 5)],
          )
        }
      }
    }
  if (
    from === region.start &&
    ['fort', 'temple', 'dome', 'palace', 'hall', 'ruins', 'cloister'].includes(type)
  ) {
    const z = from + 15,
      x = center(id, z)
    gate(build, type, x, h(x, z), -z)
  }
  scenery.add(
    ground.mesh(materials.ground, false),
    build.mesh(materials.lit),
    herbs.mesh(materials.foliage, false),
  )
}

// Stream short sections. A checkpoint can be entered without building the rest of the book.
export function landscape(scene, materials, map) {
  const sections = []
  function add(from, to, region) {
    for (let z = from; z < to; z += 18) sections.push({ z, end: Math.min(to, z + 18), region })
  }
  add(-18, 0, map.acts[0])
  for (const a of map.acts) add(a.start, a.end, a)
  add(map.length, map.length + 36, map.acts[2])
  for (const leg of map.rivers) {
    const s = new Sculpt()
    for (let i = leg.waterStart; i < leg.waterEnd; i++) {
      const x = center(map.id, i),
        u = center(map.id, i + 1),
        y = leg.y + 0.048
      s.quad(
        [x - 9.7, y, -i],
        [x + 9.7, y, -i],
        [u + 9.7, y, -i - 1],
        [u - 9.7, y, -i - 1],
        '#168b97',
        '#259aad',
        '#259aad',
        '#168b97',
      )
    }
    scene.add(s.mesh(materials.water, false))
  }
  return (z) => {
    for (const a of sections) {
      if (a.end > z - 22 && a.z < z + 68) {
        if (!a.node) {
          a.node = group(scene)
          patch(scene, materials, map, a.z, a.end, seed(1441 * map.id + a.z), a.node, a.region)
        }
        a.node.visible = true
      } else if (a.node) {
        if (a.end < z - 35) {
          for (const child of a.node.children) child.geometry.dispose()
          a.node.removeFromParent()
          a.node = null
        } else a.node.visible = false
      }
    }
  }
}

const noise = `
  float rand2(vec2 p) {
    vec3 p3=fract(vec3(p.xyx)*.1031);
    p3+=dot(p3,p3.yzx+33.33);
    return fract((p3.x+p3.y)*p3.z);
  }
  float haze(vec2 p){
    vec2 i=floor(p), f=fract(p);
    f=f*f*(3.0-2.0*f);
    return mix(mix(rand2(i),rand2(i+vec2(1.,0.)),f.x),mix(rand2(i+vec2(0.,1.)),rand2(i+vec2(1.)),f.x),f.y);
  }`
function painted(material, type, clock) {
  material.customProgramCacheKey = () => type
  material.onBeforeCompile = (shader) => {
    shader.uniforms.clock = clock
    shader.vertexShader =
      'varying vec3 coords; uniform float clock;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      coords=position;
      ${type === 'leaves' ? 'transformed.x += .028*sin(position.z*1.7+clock*2.0+position.x*.19);' : ''}`,
      )
    shader.fragmentShader =
      'varying vec3 coords; uniform float clock;\n' +
      noise +
      '\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      ${
        type === 'river'
          ? `
        vec2 p=coords.xz*vec2(1.2,5.)+vec2(.35,.8)*clock;
        float waves=haze(p)+.4*haze(p*vec2(1.,1.8)-clock*1.6);
        diffuseColor.rgb+=vec3(.68,.89,.72)*smoothstep(1.,1.2,waves)+vec3(.06,.11,.079)*waves;`
          : type === 'stone'
            ? `
        vec2 stone=coords.xz+coords.y*vec2(.23,1.);
        diffuseColor.rgb*=.88+.25*haze(stone*2.7);`
            : type === 'road'
              ? `
        vec2 uvGround=coords.xz;
        float dirt=haze(uvGround*.79)*.35+haze(uvGround*3.62)*.24+haze(uvGround*28.)*.11;
        diffuseColor.rgb*=.65+dirt;`
              : ''
      }`,
      )
  }
  return material
}
export function environment(scene, map, low) {
  const clock = { value: 0 },
    sunset = [1, 5, 8, 12, 14, 19, 22, 24, 27, 28, 31, 35, 45, 47].includes(map.id)
  const skycolor = sunset ? '#4f879c' : '#2985b2'
  const horizon = sunset ? '#ffd198' : '#ffeace'
  const sun = new T.DirectionalLight(sunset ? '#ffe0a7' : '#fff1ca', 2.22)
  scene.add(sun, sun.target, new T.HemisphereLight('#fff6e9', '#deb2a4', 1.84))
  const rim = new T.DirectionalLight('#bae8ff', 0.57)
  rim.position.set(-4, 6, 4)
  scene.add(rim)
  sun.castShadow = !low
  const cam = sun.shadow.camera
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(cam, { near: 0.1, far: 90, left: -17, right: 17, top: 17, bottom: -17 })
  cam.updateProjectionMatrix()
  sun.shadow.normalBias = 0.033
  sun.shadow.bias = -0.00042
  scene.background = new T.Color(horizon)
  scene.fog = new T.FogExp2(horizon, 0.027)
  const surface = () => new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  const mats = {
    lit: painted(surface(), 'stone', clock),
    cloth: surface(),
    ground: painted(surface(), 'road', clock),
    foliage: painted(surface(), 'leaves', clock),
    water: painted(surface(), 'river', clock),
    glow: new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true }),
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(140, 32, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { high: { value: new T.Color(skycolor) }, edge: { value: new T.Color(horizon) }, clock },
      vertexShader:
        'varying vec3 p; void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform vec3 high; uniform vec3 edge; varying vec3 p; uniform float clock;
    ${noise}
    void main(){
      vec3 d=normalize(p);
      float sun=distance(d,normalize(vec3(.38,.21,-1.)));
      vec3 col=mix(edge,high,clamp((d.y+.02)*1.93,0.,1.));
      vec2 uv=d.xz/max(.06,d.y)*1.3+clock*.009;
      float cloud=haze(uv)*.55+haze(uv*3.)*.29+haze(uv*7.)*.16;
      col=mix(col,vec3(1.,.86,.74),smoothstep(.48,.77,cloud)*smoothstep(.0,.16,d.y)*.77);
      col+=vec3(1.,.54,.23)*(.024/(sun*.57+.024))+vec3(2.,1.86,1.46)*(1.-smoothstep(.04,.044,sun));
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
    }),
  )
  sky.renderOrder = -4
  scene.add(sky)
  const far = group(scene),
    r = seed(map.id * 912)
  for (let j = 0; j < 3; j++) {
    const m = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false })
    const s = new Sculpt()
    for (let i = 0; i < 27; i++) {
      const a = (TAU * i) / 27,
        d = 58 + j * 15
      const k = mix('#46677c', horizon, 0.38 + j * 0.17 + r() * 0.12)
      s.rock(Math.cos(a) * d, -6, Math.sin(a) * d, 10 + r() * 13, 10 + j * 4 + r() * 10, 12, k, r, 6)
    }
    far.add(s.mesh(m, false))
  }
  // Distant ridges veil the far edge of the streamed valley.
  const edge = new T.Mesh(
    new T.CylinderGeometry(69, 69, 17, 64, 1, true),
    new T.MeshBasicMaterial({ color: horizon, side: T.BackSide, fog: false }),
  )
  edge.position.y = -8.6
  far.add(edge)
  const show = landscape(scene, mats, map)
  function update(p, t, camera) {
    show(p.z)
    clock.value = t
    sky.position.copy(camera.position)
    far.position.set(camera.position.x, camera.position.y - 3, camera.position.z)
    const z = -Math.floor(p.z / 2) * 2 - 6,
      y = terrain(map, p.x, p.z)
    sun.position.set(17, y + 23, z - 13)
    sun.target.position.set(0, y, z)
  }
  return { mats, update }
}
