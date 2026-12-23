// Small low-poly mesh builder. A tree, a body segment or a whole street can
// share a single draw call. All positions here are local Three coordinates.
import * as T from 'three'
const paints = new Map()
export const rgb = (c) => {
  if (typeof c !== 'string') return c
  if (!paints.has(c)) paints.set(c, new T.Color(c))
  return paints.get(c)
}
export const tint = (c, f) => rgb(c).clone().multiplyScalar(f)
export const mix = (a, b, t) => rgb(a).clone().lerp(rgb(b), t)
export const TAU = Math.PI * 2
const ringCache = []
function ring(n) {
  return (ringCache[n] ??= Array.from({ length: n }, (_, i) => [
    Math.sin((i * TAU) / n),
    Math.cos((i * TAU) / n),
  ]))
}
export class Sculpt {
  constructor() {
    this.xyz = []
    this.colors = []
    this.idx = []
  }
  vertex(x, y, z, color) {
    this.xyz.push(x, y, z)
    const { r, g, b } = rgb(color)
    this.colors.push(r, g, b)
  }
  tri(a, b, c, k, l = k, m = k) {
    const i = this.xyz.length / 3
    this.vertex(...a, k)
    this.vertex(...b, l)
    this.vertex(...c, m)
    this.idx.push(i, i + 1, i + 2)
  }
  quad(a, b, c, d, k, l = k, m = k, n = k) {
    const i = this.xyz.length / 3
    this.vertex(...a, k)
    this.vertex(...b, l)
    this.vertex(...c, m)
    this.vertex(...d, n)
    this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  box(x, y, z, w, h, d, c) {
    const l = x - w / 2,
      r = x + w / 2,
      s = y - h / 2,
      t = y + h / 2,
      b = z - d / 2,
      f = z + d / 2
    const lo = tint(c, 0.78)
    this.quad([l, s, f], [r, s, f], [r, t, f], [l, t, f], lo, lo, c, c)
    this.quad([r, s, b], [l, s, b], [l, t, b], [r, t, b], lo, lo, c, c)
    this.quad([r, s, f], [r, s, b], [r, t, b], [r, t, f], lo, lo, c, c)
    this.quad([l, s, b], [l, s, f], [l, t, f], [l, t, b], lo, lo, c, c)
    this.quad([l, t, f], [r, t, f], [r, t, b], [l, t, b], c)
    this.quad([l, s, b], [r, s, b], [r, s, f], [l, s, f], lo)
  }
  // Ring records are height, radius, depth, optional local x/z and paint.
  profile(x, y, z, rows, c, n = 10) {
    let start = this.xyz.length / 3
    for (let j = 0; j < rows.length; j++) {
      const [h, w, d = w, u = 0, v = 0, k = c] = rows[j]
      for (const [s, t] of ring(n)) this.vertex(x + u + w * s, y + h, z + v + d * t, k)
      if (j)
        for (let i = 0; i < n; i++) {
          const a = start + i,
            b = start + ((i + 1) % n)
          this.idx.push(a - n, b - n, a, b - n, b, a)
        }
      start += n
    }
  }
  orb(x, y, z, w, h, d, c, n = 8) {
    this.profile(
      x,
      y,
      z,
      [
        [-h, 0, 0, 0, 0, tint(c, 0.57)],
        [-h * 0.48, w * 0.86, d * 0.86, 0, 0, tint(c, 0.8)],
        [h * 0.23, w, d],
        [h * 0.78, w * 0.64, d * 0.64],
        [h, 0],
      ],
      c,
      n,
    )
  }
  rock(x, y, z, w, h, d, c, r, n = 7) {
    let start = this.xyz.length / 3
    const offset = r() - 0.5
    for (let j = 0; j < 3; j++) {
      for (const [s, t] of ring(n)) {
        const f = (0.84 + r() * 0.24) * [0.94, 1, 0.77][j]
        this.vertex(
          x + w * (s * f + offset * 0.21 * j),
          y + h * ([-0.63, 0.04, 0.73][j] + r() * 0.28),
          z + t * d * f,
          tint(c, [0.48, 0.84, 1.14][j] * (0.84 + r() * 0.3)),
        )
      }
      if (j)
        for (let i = 0; i < n; i++) {
          const a = start + i,
            b = start + ((i + 1) % n)
          this.idx.push(a - n, b - n, a, b - n, b, a)
        }
      start += n
    }
    this.vertex(x + w * offset * 0.38, y + h * 1.08, z, tint(c, 1.16))
    for (let i = 0; i < n; i++) this.idx.push(start - n + i, start - n + ((i + 1) % n), start)
  }
  rod(a, b, w, c, end = w, n = 7) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dz = b[2] - a[2]
    const length = Math.hypot(dx, dy, dz) || 1
    let ux = dz,
      uy = 0,
      uz = -dx
    if (Math.abs(dx) + Math.abs(dz) < 0.00001) {
      ux = 1
      uz = 0
    }
    const len = Math.hypot(ux, uz)
    ux /= len
    uz /= len
    const vx = (dy * uz) / length,
      vy = (dz * ux - dx * uz) / length,
      vz = (-dy * ux) / length
    const start = this.xyz.length / 3
    for (const [s, t] of ring(n)) {
      const x = s * ux + t * vx,
        y = s * uy + t * vy,
        z = s * uz + t * vz
      this.vertex(a[0] + x * w, a[1] + y * w, a[2] + z * w, c)
      this.vertex(b[0] + x * end, b[1] + y * end, b[2] + z * end, c)
    }
    for (let i = 0; i < n; i++) {
      const j = start + i * 2,
        k = start + ((i + 1) % n) * 2
      this.idx.push(j, j + 1, k, k, j + 1, k + 1)
      if (i > 0 && i < n - 1) this.idx.push(start, k, j, start + 1, j + 1, k + 1)
    }
  }
  pipe(pts, w, k, n = 6) {
    for (let i = 1; i < pts.length; i++) this.rod(pts[i - 1], pts[i], w, k, w, n)
  }
  mesh(material, shadow = true) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    g.setIndex(this.idx)
    g.computeVertexNormals()
    const mesh = new T.Mesh(g, material)
    mesh.receiveShadow = true
    mesh.castShadow = shadow
    return mesh
  }
}
export function group(parent, x = 0, y = 0, z = 0) {
  const node = new T.Group()
  node.position.set(x, y, z)
  parent.add(node)
  return node
}
export function part(parent, material, create, x = 0, y = 0, z = 0) {
  const s = new Sculpt()
  create(s)
  const shape = s.mesh(material)
  shape.position.set(x, y, z)
  parent.add(shape)
  return shape
}
export function release(root, materials = false, keep = null) {
  const used = new Set()
  root.traverse((child) => {
    if (child.geometry) used.add(child.geometry)
    if (materials && child.material && !keep?.has(child.material)) {
      used.add(child.material)
      if (child.material.map) used.add(child.material.map)
    }
  })
  used.forEach((g) => g.dispose())
  root.removeFromParent()
}
